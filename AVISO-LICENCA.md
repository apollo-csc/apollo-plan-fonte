# ApolloPlan: código-fonte (AGPL-3.0)

O ApolloPlan é uma versão modificada do **Plane Community Edition**
(Copyright (c) 2023-present Plane Software, Inc. and contributors),
distribuída sob a **GNU Affero General Public License v3.0** (arquivo `LICENSE.txt`).

- Versão: `v1.3.5-apollo` (commit de origem `139a4b14bdc128444f4a12cda39c32a667d06f30`, de 2026-12-28)
- Base do upstream: Plane CE `v1.3.1` (commit `d0a4adc55bb1fa5b8c221c0c680b992d2677e9c5`)
- Modificações: Apollo Solution, 2026. A lista dos arquivos modificados,
  incluídos e removidos em relação à base está em `MODIFICACOES-APOLLO.md`.
- Os avisos de copyright e a licença originais foram mantidos (`LICENSE.txt`, `COPYRIGHT.txt`).
- Ficaram de fora só a configuração de servidor (`deploy.apollo/`), os fluxos de CI
  do upstream (`.github/workflows/`) e as capturas de tela do manual (`docs/manual-cliente/`),
  que não fazem parte do programa.
- Comentários internos sem efeito no código foram retirados desta cópia.
- As fontes Geist e Geist Mono (SIL Open Font License 1.1) são arquivos à parte, servidos em `/fontes/`.
- Build: `docker compose -f build.apollo.yml build` (Dockerfiles em `apps/*/`).

This repository is the Corresponding Source of the ApolloPlan network service,
a modified version of Plane CE, licensed under the GNU AGPL v3.0 (see LICENSE.txt).
