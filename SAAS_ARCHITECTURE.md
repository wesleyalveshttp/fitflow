# FitFlow Enterprise SaaS Architectural Blueprint
### Documento de Arquitetura, Banco de Dados, Segurança e Engenharia DevOps

Este documento define a especificação técnica oficial do **FitFlow Enterprise SaaS**, elevando a plataforma atual para uma infraestrutura multi-tenant global resiliente, projetada para alta disponibilidade e escalabilidade vertical/horizontal para milhões de usuários (academias, personal trainers, professores, nutricionistas, alunos e administradores gerais).

---

## 1. Arquitetura de Pastas e Domínios (Monorepo Modular)

Para acomodar múltiplos canais de interface mantendo máxima reutilização de tipos e regras de negócio, a plataforma é estruturada como um Monorepo baseado em **pnpm-workspaces** ou **Lerna**.

```
fitflow-saas/
├── apps/
│   ├── web/                    # Dashboard SPA das Academias, Nutricionistas e Admin Geral (React + Vite)
│   ├── mobile/                 # Aplicativo do Aluno e Personal Trainer (React Native + Expo - Offline First)
│   └── admin/                  # Painel Administrativo Geral Multi-Tenant (React + Tailwind)
├── packages/
│   ├── ui/                     # Design System compartilhado (Componentes Atômicos Tailwind + Framer Motion)
│   ├── types/                  # Definições de Tipos TypeScript compartilhadas (Zod Schemas & Database Entities)
│   ├── hooks/                  # Custom Hooks reutilizáveis (Sincronização Offline, Haptics, Biometrics)
│   ├── utils/                  # Auxiliares Utilitários (Formatadores de Macros, Cálculos de IMC/Gasto Energético)
│   ├── theme/                  # Design Tokens de Cores, Tipografias, Espaçamentos (Themes Light & Dark)
│   └── api-client/             # Cliente de comunicação de rede unificado com Axios interceptores
├── backend/
│   ├── src/
│   │   ├── config/             # Configurações globais (Express, CORS, Helmet, Redis, Firebase Admin, Stripe)
│   │   ├── middleware/         # Middlewares (Rate Limiter, Error Handler, RBAC Auth, Audit Logging)
│   │   └── modules/            # Módulos Funcionais baseados em Domínios (DDD / Clean Architecture)
│   │       ├── auth/           # Fluxo de Login, Registro, Refresh Token, Google/Apple, 2FA
│   │       ├── users/          # Gerenciamento de usuários e perfis específicos (Professores, Nutris)
│   │       ├── gyms/           # Multi-tenancy (Academias, Unidades, Configurações de Branding)
│   │       ├── workouts/       # Prescrição de treinos, exercícios, cronômetros e histórico de cargas
│   │       ├── nutrition/      # Planos alimentares inteligentes, ingestão de água, cálculo de calorias/macros
│   │       ├── gamification/   # Motor de Recompensas, Níveis, Ligas, Desafios Diários e FitCoins
│   │       ├── marketplace/    # Catálogo de suplementos, vestuários, cupons e processamento de compras
│   │       ├── social/         # Comunidade, Feed de Posts, Curtidas, Comentários e Histórias
│   │       └── reports/        # BI, KPIs financeiros, evolução de cargas e taxa de retenção de alunos
└── database/
    ├── prisma/
    │   ├── schema.prisma       # Arquivo de Schema Unificado para PostgreSQL
    │   └── seed.ts             # Seeder profissional para desenvolvimento e sandbox de teste
```

---

## 2. Modelagem do Banco de Dados (PostgreSQL + Prisma)

O banco de dados do FitFlow utiliza o **PostgreSQL** para garantir consistência referencial total (ACID), transações seguras de checkout e consultas relacionais complexas de evolução corporal. O **Prisma ORM** é adotado como a camada oficial de gerenciamento de dados.

### Políticas Globais do Banco de Dados
1. **Auditoria Geral**: Todas as tabelas principais possuem os campos:
   * `created_at` (timestamp, default now)
   * `updated_at` (timestamp, auto update)
   * `deleted_at` (timestamp para suporte nativo a **Soft Delete**)
   * `created_by` (UUID de referência ao usuário criador)
   * `updated_by` (UUID do último usuário que modificou o registro)
   * `version` (inteiro padrão `1` incrementado automaticamente para **Optimistic Locking** de concorrência)
2. **Multi-Tenancy por Isolamento Lógico**: Todos os dados corporativos possuem uma Foreign Key referenciando `gym_id`, assegurando que consultas de rede nunca vazem dados entre franquias ou academias concorrentes.
3. **Indexação Estratégica**: Criação de índices compostos em chaves estrangeiras comuns e filtros frequentes para latência sub-milisegundo (ex: `@@index([gym_id, deleted_at])`).

---

## 3. Segurança e Autenticação

A arquitetura de segurança do FitFlow SaaS é baseada nos padrões de segurança da indústria bancária e de saúde (HIPAA/LGPD).

### Fluxo de Autenticação Dual-Engine
* **Firebase Authentication (Mobile/B2C)**: Utilizado para login rápido dos alunos via redes sociais (Google Login e Apple Login), gerando um `IdToken` JWT criptografado e seguro transmitido sob HTTPS.
* **JWT Customizado (B2B/Backend)**: O servidor Express valida o token Firebase ou processa o login B2B tradicional utilizando segredos RSA-256 rotacionados via AWS Secrets Manager / HashiCorp Vault.

```
[Cliente App] ---> (Google / Apple Auth) ---> [Firebase Auth Provider]
     |                                                 | (Retorna ID Token)
     v                                                 v
[API Gateway] <--- (Verifica ID Token Assinado) -------+
     |
     |---> (Gera JWT & Refresh Token com RBAC e Sessions e armazena em Cookie HTTPOnly)
     v
[Banco de Dados / Redis]
```

### Controle de Acessos Baseado em Funções (RBAC)
Cada endpoint é decorado com um validador de papéis para assegurar o menor privilégio necessário:
* `ADMIN_GERAL`: Acesso de super-administrador (faturamento global, provisionamento de novas redes).
* `ACADEMIA`: Dono da franquia (visualização de relatórios financeiros, controle de mensalidades).
* `PROFESSOR` / `PERSONAL_TRAINER`: Prescrever treinos, visualizar evolução de cargas de seus respectivos alunos.
* `NUTRICIONISTA`: Acesso aos diários alimentares, prescrição de planos e exames corporais.
* `ALUNO`: Acesso pessoal à ficha de treino, diário alimentar, feed de posts e gamificação.

### Proteções de Infraestrutura Adicionais
* **Helmet.js**: Configuração de headers HTTP seguros para mitigação de clickjacking, XSS e sniffing.
* **CORS**: Allowlist estrita baseada nas sub-redes permitidas por tenant.
* **Rate Limiting via Redis**: Restrição a `100` requisições por minuto por IP para rotas normais e `5` tentativas por minuto para rotas sensíveis como login e 2FA.
* **Logs de Auditoria Estrita**: Gravação de toda mutação de dados sensível em banco de dados separado para compliance LGPD.

---

## 4. Estrutura de API e Tratamento de Erros

A API é estruturada sob padrão RESTful rígido sob a versão oficial `/api/v1`.

### Padrão de Resposta Unificado (JSON)
Todas as saídas da API herdam o mesmo envelope estrutural de dados para facilitar a desserialização automática no app mobile e web:

```json
{
  "success": true,
  "data": {
    "id": "work-123",
    "name": "Treino A - Supino Superior Focus",
    "exercises": []
  },
  "meta": {
    "timestamp": "2026-07-12T20:20:00Z",
    "version": "1.0.0"
  }
}
```

Em caso de falha, o tratamento de exceções global intercepta o erro e retorna uma resposta limpa, omitindo detalhes internos de infraestrutura mas provendo identificação precisa de depuração:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "O peso informado deve ser maior do que zero.",
    "details": [
      { "field": "weight", "issue": "Deve ser maior do que 0" }
    ],
    "requestId": "req-99ab-c12e"
  }
}
```

---

## 5. Dashboards & Painéis de KPIs

Cada ator possui um dashboard analítico focado em suas métricas críticas de sucesso:

1. **Admin Geral (Franqueador)**:
   * MRR (Monthly Recurring Revenue) & Churn Rate de Academias parceiras.
   * Total de usuários ativos diários (DAU) e mensais (MAU).
   * Tempo de resposta médio do serviço e status de latência das instâncias multi-regionais.
2. **Academia (Dono da Unidade)**:
   * Taxa de ocupação horária das catracas físicas.
   * Novas matrículas, renovações de assinaturas e cancelamentos no mês.
   * Produtividade e feedback de satisfação das aulas coletivas e instrutores.
3. **Professor & Personal Trainer**:
   * Alunos em situação de "Risco de Abandono" (não treinam há mais de 10 dias).
   * Volume total de treinos prescritos versus executados.
   * Lista de treinos expirados pendentes de nova periodização.
4. **Nutricionista**:
   * Taxa de aderência ao plano alimentar (calculado via diários e logs).
   * Evolução de massa magra / diminuição de percentual de gordura agregado.
   * Consultas agendadas e metas de hidratação batidas.
5. **Aluno (Aplicativo Móvel)**:
   * Dias seguidos de frequência ativa (Streak).
   * Progresso de XP, moedas FitCoins disponíveis e liga atual da semana.
   * Histórico visual em gráficos das cargas máximas por exercício.

---

## 6. Design Tokens & Design System Unificado

O Design System do FitFlow SaaS é unificado via **Tailwind CSS v4** e customizado para manter consistência absoluta de marca com transições de layouts fluidos e tempos de resposta instantâneos via GPU.

### Tokens de Tema Centralizados (`packages/theme`)
* **Dark Mode (Default Premium)**:
  * Background principal: `#070707` (Deep Obsidian Black)
  * Background de cartões: `#121215` / `#16161c` (Elevated Slate)
  * Cor de acento ativa: `#3b82f6` (Vibrant Electric Blue)
  * Cor de sucesso e gamificação: `#10b981` (SaaS Emerald Green)
  * Fontes Display: "Space Grotesk" para títulos corporativos de impacto.
  * Fontes UI: "Inter" para máxima legibilidade de números de séries e repetições.
* **Light Mode (Eye-Safe Premium)**:
  * Background principal: `#f8fafc` (Slate Light White)
  * Background de cartões: `#ffffff` (Pure White com bordas finas `#e2e8f0`)
  * Cor de acento ativa: `#2563eb` (Brand Deep Blue)
  * Cor de texto primária: `#0f172a` (Slate Dark Charcoal)

---

## 7. Serviços de Inteligência Artificial Decoplados

O FitFlow possui um motor inteligente de predição e chat assíncrono projetado para funcionar sob qualquer provedor LLM (Gemini, OpenAI, Claude) através de um Adapter unificado.

```
+------------------+
| AI Service Engine|
+------------------+
         |
         v (Adapter Interface)
  +---------------+----------------+----------------+
  |               |                |                |
  v               v                v                v
[Gemini SDK]  [OpenAI SDK]    [Claude SDK]    [Mock Simulator]
```

### Aplicações de IA Ativas
1. **Coach IA**: Analisa o histórico de execução física de séries, peso e repetições do aluno, gerando uma resposta motivacional de ponta, recalculando os limites de fadiga e sugerindo aumentos de carga exatos baseados em repetições de reserva.
2. **Nutrição IA**: Responde a perguntas sobre substituições alimentares em tempo real e calcula planos alimentares inteiros com base no peso, altura e objetivo do aluno.
3. **Analytics IA (Retenção)**: Classifica os perfis dos alunos baseados na assiduidade histórica e gera de forma autônoma notificações de resgate e incentivos customizados antes do cancelamento da matrícula.

---

## 8. Estrutura de DevOps, Integração Contínua & Deploy

O SaaS é empacotado e orquestrado para deploy contínuo ultra-rápido de forma declarativa.

### Pipeline de Deploy (GitHub Actions)
```yaml
# .github/workflows/deploy.yml
name: SaaS Production CD Pipeline

on:
  push:
    branches: [ main ]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install pnpm & Node.js
        uses: pnpm/action-setup@v3
        with:
          version: 9.0.0
      - run: pnpm install
      - run: pnpm run lint
      - run: pnpm run test

  build-and-deploy:
    needs: validate
    runs-on: ubuntu-latest
    steps:
      - name: Build Docker Container
        run: docker build -t gcr.io/fitflow-saas/backend:latest .
      - name: Push to Google Artifact Registry
        run: docker push gcr.io/fitflow-saas/backend:latest
      - name: Trigger Cloud Run Blue-Green Update
        run: gcloud run deploy fitflow-saas-api --image gcr.io/fitflow-saas/backend:latest --platform managed
```

### Tecnologias de Produção Recomendadas
* **Hospedagem**: Google Cloud Run (Container sem estado, escalonamento automático de zero a milhares de containers ativos).
* **Banco de Dados**: Supabase / AWS Aurora Serverless PostgreSQL (gerenciamento elástico com pooler integrado de alto rendimento PgBouncer).
* **Caching de Dados**: Redis (armazenamento de sessões JWT de alta rotação, contadores de rate limit e listas de compras temporárias).
* **Armazenamento de Imagens**: Google Cloud Storage / Amazon S3 (gerenciamento dos avatares de fotos de antes/depois e imagens do feed da comunidade).

---

## 9. Diretrizes de Qualidade e Boas Práticas (Cultura de Engenharia)

Todos os desenvolvedores que colaboram no ecossistema do FitFlow SaaS devem aderir estritamente às seguintes diretrizes:

* **S.O.L.I.D.**:
  * *Single Responsibility*: Componentes de UI lidam exclusivamente com renderização física; chamadas de API são isoladas no módulo `api-client`.
  * *Open/Closed*: Novas funcionalidades de IA devem estender a classe abstrata `AIService` ao invés de modificar condicionais gigantes em controladores.
* **Clean Code**: Nomes de variáveis literais em inglês/português expressando intenção (ex: `weightLoadedSum` ao invés de `wls`).
* **Repository Pattern & Service Layer**: Todas as consultas ao banco pelo Prisma devem estar contidas em arquivos `.repository.ts` dentro do módulo de domínio apropriado para isolar a regra de negócio de infraestruturas físicas de persistência de dados.
