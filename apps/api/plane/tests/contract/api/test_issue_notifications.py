# Copyright (c) 2023-present Plane Software, Inc. and contributors
# SPDX-License-Identifier: AGPL-3.0-only
# See the LICENSE file for details.

"""
Contrato: ações feitas pela API v1 (X-API-Key) geram a notificação in-app
nativa (sininho/Inbox), igual à interface web.

As tasks Celery são executadas de forma síncrona: `.delay` de `issue_activity`
e de `notifications` é substituído por uma chamada direta à função.
O Redis (usado por `issue_activity` para guardar o `origin`) é mockado.
"""

from unittest.mock import MagicMock, patch

import pytest
from django.core import mail
from rest_framework import status

from plane.db.models import (
    Issue,
    IssueAssignee,
    IssueComment,
    IssueSubscriber,
    Notification,
    Project,
    ProjectMember,
    State,
    User,
    WorkspaceMember,
)


def _mention_html(user_id):
    """Menção no formato que o editor do Plane grava em comment_html."""
    return (
        f'<p>Olá <mention-component id="m-{user_id}" entity_identifier="{user_id}" '
        f'entity_name="user_mention"></mention-component>, pode revisar?</p>'
    )


@pytest.fixture
def run_tasks_sync():
    """Roda issue_activity e notifications na hora, sem broker e sem Redis."""
    from plane.bgtasks import issue_activities_task
    from plane.bgtasks.notification_task import notifications

    with (
        patch(
            "plane.api.views.issue.issue_activity.delay",
            side_effect=lambda **kwargs: issue_activities_task.issue_activity(**kwargs),
        ) as issue_activity_delay,
        patch(
            "plane.bgtasks.issue_activities_task.notifications.delay",
            side_effect=lambda **kwargs: notifications(**kwargs),
        ),
        patch("plane.bgtasks.issue_activities_task.redis_instance", return_value=MagicMock()),
        patch("plane.api.views.issue.model_activity.delay"),
    ):
        yield issue_activity_delay


@pytest.fixture
def project(db, workspace, create_user):
    project = Project.objects.create(
        name="Projeto Notificações",
        identifier="PN",
        workspace=workspace,
        created_by=create_user,
    )
    ProjectMember.objects.create(project=project, member=create_user, role=20, is_active=True)
    return project


@pytest.fixture
def states(project):
    backlog = State.objects.create(
        name="Backlog", group="backlog", project=project, workspace=project.workspace, default=True
    )
    em_aprovacao = State.objects.create(
        name="Em aprovação", group="started", project=project, workspace=project.workspace
    )
    return {"backlog": backlog, "em_aprovacao": em_aprovacao}


def _make_member(project, email, first_name):
    user = User.objects.create(email=email, username=email, first_name=first_name, last_name="Teste")
    WorkspaceMember.objects.create(workspace=project.workspace, member=user, role=15)
    ProjectMember.objects.create(project=project, member=user, role=15, is_active=True)
    return user


@pytest.fixture
def colega(project):
    return _make_member(project, "colega@plane.so", "Colega")


@pytest.fixture
def issue(project, states, create_user):
    return Issue.objects.create(
        name="Item existente",
        project=project,
        workspace=project.workspace,
        state=states["backlog"],
        created_by=create_user,
    )


def _issues_url(workspace, project):
    return f"/api/v1/workspaces/{workspace.slug}/projects/{project.id}/issues/"


def _comments_url(workspace, project, issue):
    return f"{_issues_url(workspace, project)}{issue.id}/comments/"


@pytest.mark.contract
class TestApiV1Notifications:
    @pytest.mark.django_db
    def test_comment_with_mention_notifies_mentioned_user(
        self, api_key_client, workspace, project, issue, colega, create_user, run_tasks_sync
    ):
        response = api_key_client.post(
            _comments_url(workspace, project, issue),
            {"comment_html": _mention_html(colega.id)},
            format="json",
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert run_tasks_sync.call_args.kwargs.get("notification") is True

        notification = Notification.objects.get(receiver=colega, entity_identifier=issue.id)
        assert notification.sender == "in_app:issue_activities:mentioned"
        assert notification.triggered_by_id == create_user.id
        assert notification.data["issue_activity"]["field"] == "comment"
        # O mencionado passa a acompanhar o item, como na interface
        assert IssueSubscriber.objects.filter(issue=issue, subscriber=colega).exists()
        # Quem comentou não recebe aviso de si mesmo
        assert not Notification.objects.filter(receiver=create_user).exists()
        # Nenhum e-mail é enviado de forma síncrona (envio depende do SMTP/agendador)
        assert len(mail.outbox) == 0

    @pytest.mark.django_db
    def test_comment_without_mention_component_does_not_notify(
        self, api_key_client, workspace, project, issue, colega, run_tasks_sync
    ):
        # Texto cru no formato @[uuid] não é uma menção para o Plane
        response = api_key_client.post(
            _comments_url(workspace, project, issue),
            {"comment_html": f"<p>Olá @[{colega.id}]</p>"},
            format="json",
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert not Notification.objects.filter(receiver=colega).exists()

    @pytest.mark.django_db
    def test_comment_edit_adding_mention_notifies_mentioned_user(
        self, api_key_client, workspace, project, issue, colega, create_user, run_tasks_sync
    ):
        comment = IssueComment.objects.create(
            issue=issue,
            project=project,
            workspace=workspace,
            comment_html="<p>Rascunho</p>",
            actor=create_user,
            created_by=create_user,
        )

        response = api_key_client.patch(
            f"{_comments_url(workspace, project, issue)}{comment.id}/",
            {"comment_html": _mention_html(colega.id)},
            format="json",
        )

        assert response.status_code == status.HTTP_200_OK
        assert run_tasks_sync.call_args.kwargs.get("notification") is True
        notification = Notification.objects.get(receiver=colega, entity_identifier=issue.id)
        assert notification.sender == "in_app:issue_activities:mentioned"

    @pytest.mark.django_db
    def test_create_issue_with_assignee_notifies_assignee(
        self, api_key_client, workspace, project, states, colega, create_user, run_tasks_sync
    ):
        response = api_key_client.post(
            _issues_url(workspace, project),
            {"name": "Novo item atribuído", "assignees": [str(colega.id)]},
            format="json",
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert run_tasks_sync.call_args.kwargs.get("notification") is True
        issue_id = response.data["id"]
        assert IssueAssignee.objects.filter(issue_id=issue_id, assignee=colega).exists()

        notification = Notification.objects.get(receiver=colega, entity_identifier=issue_id)
        assert notification.sender == "in_app:issue_activities:assigned"
        assert notification.data["issue_activity"]["field"] == "assignees"
        assert not Notification.objects.filter(receiver=create_user).exists()

    @pytest.mark.django_db
    def test_update_issue_assignee_notifies_assignee(
        self, api_key_client, workspace, project, issue, colega, run_tasks_sync
    ):
        response = api_key_client.patch(
            f"{_issues_url(workspace, project)}{issue.id}/",
            {"assignees": [str(colega.id)]},
            format="json",
        )

        assert response.status_code == status.HTTP_200_OK
        assert run_tasks_sync.call_args.kwargs.get("notification") is True
        notification = Notification.objects.get(receiver=colega, entity_identifier=issue.id)
        assert notification.sender == "in_app:issue_activities:assigned"
        assert notification.data["issue_activity"]["field"] == "assignees"

    @pytest.mark.django_db
    def test_state_change_notifies_assignee(
        self, api_key_client, workspace, project, issue, states, colega, run_tasks_sync
    ):
        # Colega já é responsável pelo item (e, portanto, assinante)
        IssueAssignee.objects.create(issue=issue, assignee=colega, project=project, workspace=workspace)
        IssueSubscriber.objects.create(issue=issue, subscriber=colega, project=project, workspace=workspace)

        response = api_key_client.patch(
            f"{_issues_url(workspace, project)}{issue.id}/",
            {"state": str(states["em_aprovacao"].id)},
            format="json",
        )

        assert response.status_code == status.HTTP_200_OK
        assert run_tasks_sync.call_args.kwargs.get("notification") is True
        notification = Notification.objects.get(receiver=colega, entity_identifier=issue.id)
        assert notification.data["issue_activity"]["field"] == "state"
        assert notification.data["issue_activity"]["new_value"] == "Em aprovação"
