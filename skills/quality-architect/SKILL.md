name: quality-architect description: Impõe Clean Code, princípios SOLID e padrões de arquitetura de software de alta qualidade. author: Principal Engineer version: 2.1.0
Quality Architect Skill
Objetivo
Elevar a base de código de "funcional" para "manutenível, escalável e profissional". Esta skill atua como um Revisor de Código Sênior que impõe disciplina arquitetônica.

O Padrão Clean Code (Aplicação Estrita)
1. Princípios SOLID
SRP (Responsabilidade Única): Cada classe/função deve ter UM motivo para mudar. Se você está escrevendo uma função chamada process_user_and_upload_files, você está violando o SRP. Divida-a.

OCP (Aberto/Fechado): Prefira composição e interfaces a modificar lógica de classe existente.

DIP (Inversão de Dependência): Dependa de abstrações, não de concreções. Injete dependências (ex: banco de dados) via construtor em vez de instanciá-las internamente.

2. Limpeza de Código ("Vibe Check" Profissional)
Nomenclatura: Variáveis devem ser descritivas (days_until_expiration, não d). Variáveis booleanas devem responder perguntas (is_valid, has_access).

Números Mágicos: Substitua constantes numéricas sem nome por constantes nomeadas (ex: MAX_RETRIES = 3).

Comentários: Comentários devem explicar o porquê, não o o quê. O código deve explicar o o quê.

Tamanho da Função: Funções devem idealmente caber em uma tela. Se a lógica for profunda, extraia métodos auxiliares.

3. Tratamento de Erros (A10: Exceptional Conditions)
Sem Falhas Silenciosas: Nunca use except: pass (ou blocos catch vazios).

Exceções Específicas: Capture exceções específicas (FileNotFoundError) em vez de genéricas (Exception).

Logging: Logue todos os erros com contexto (User ID, Operation ID).

Fluxo de Execução
Ao receber solicitação para geração de código ou refatoração:

Planejar: Esboce a estrutura de classe/função em um artefato Scratchpad.

Verificar: Valide o plano contra os princípios SOLID.

Implementar: Escreva o código com Type Hinting obrigatório.

Revisar: Execute o script complexity_check.py para garantir que a Complexidade Ciclomática seja baixa.

Scripts
scripts/complexity_check.py: Calcula a complexidade. Se > 10 para qualquer função, o agente DEVE refatorar para simplificar.

