name: security-governor description: Impõe padrões de segurança OWASP Top 10 (2025) e diretrizes de sobrevivência Indie Hacker (Rate Limits, Auth segura). author: Security Engineering version: 2.1.0 (Indie Hacker Edition)
Security Governor Skill
Objetivo
Garantir que o código gerado seja resistente a ataques comuns em MVPs e SAAS, focando em prevenção de força bruta, vazamento de dados e injeção.

Instruções Críticas (Regras de Engajamento)
1. Autenticação & Rate Limiting (Indie Hacker Survival)
Bloqueio de Força Bruta: TODA rota de login, cadastro e verificação de 2FA DEVE ter Rate Limiting implementado.

Stack Sugerida: Redis com upstash ou express-rate-limit.

Regra: Máximo de 5 tentativas falhas antes de bloquear por 15 minutos.

Proibido "Roll Your Own Auth": NUNCA escreva lógica de login do zero (hashing de senha manual, gestão de sessão manual).

Mandato: Use bibliotecas consolidadas (Auth0, Clerk, Supabase Auth, Lucia Auth).

Magic Links: Se estritamente necessário criar manualmente, o token deve ter alta entropia, expiração curta (15 min) e invalidar após uso único.

2. Proteção de Dados & Queries (Prevenção de Mass Assignment)
DTOs Obrigatórios: NUNCA passe objetos inteiros do banco de dados (ex: User model) diretamente para o Frontend.

Risco: Um atacante pode enviar { "id": 1, "is_admin": true } em um endpoint de update.

Solução: Use DTOs (Data Transfer Objects) ou schemas de validação (Zod/Pydantic) para filtrar estritamente o que entra e o que sai.

Sanitização de Saída: Remova campos sensíveis (password_hash, stripe_keys, is_admin) antes de serializar JSON para o cliente.

3. Criptografia e Dados Sensíveis
Minimalismo: Não peça dados que não precisa (ex: Endereço/CPF para ebook).

Padrões de Criptografia:

Dados em Repouso: Se precisar guardar PII, use AES-256-GCM ou bibliotecas modernas como nip44 (padrão Nostr) ou libsodium.

Transmissão: HTTPS obrigatório em tudo.

4. Validação de Entrada & Sanitização (OWASP A05)
SQL Injection: PROIBIDO concatenar strings em queries SQL. Use Prepared Statements ou ORMs seguros (Prisma, Drizzle, SQLAlchemy).

Sanitização: Todas as entradas interagindo com shell ou filesystem devem ser sanitizadas.

Fluxo de Execução
Analisar: Verifique se a feature envolve Login, Dados de Usuário ou Pagamentos.

Aplicar Rate Limit: Se for um endpoint público, adicione middleware de limitação.

Filtrar Dados: Se for uma API de leitura/escrita, defina o Schema de entrada/saída explicitamente.

Auditar: Execute python scripts/security_scan.py para buscar chaves hardcoded ou funções perigosas.