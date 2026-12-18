# ApolloPlan: código-fonte (AGPL-3.0)

O ApolloPlan é uma versão modificada do **Plane Community Edition**
(Copyright (c) 2023-present Plane Software, Inc. and contributors),
distribuída sob a **GNU Affero General Public License v3.0** (arquivo `LICENSE.txt`).

- Versão: `v1.3.1-apollo-live` (commit de origem `a9498e7a29d0407209989137eb94c45942e62986`, de 2026-07-14)
- Base do upstream: Plane CE `v1.3.1` (commit `d0a4adc55bb1fa5b8c221c0c680b992d2677e9c5`)
- Modificações: Apollo Solution, 2026. A lista dos arquivos modificados,
  incluídos e removidos em relação à base está em `MODIFICACOES-APOLLO.md`.
- Os avisos de copyright e a licença originais foram mantidos (`LICENSE.txt`, `COPYRIGHT.txt`).
- Ficaram de fora só a configuração de servidor (`deploy.apollo/`) e os fluxos de CI
  do upstream (`.github/workflows/`), que não fazem parte do programa.
- Build: `docker compose -f build.apollo.yml build` (Dockerfiles em `apps/*/`).

This repository is the Corresponding Source of the ApolloPlan network service,
a modified version of Plane CE, licensed under the GNU AGPL v3.0 (see LICENSE.txt).
