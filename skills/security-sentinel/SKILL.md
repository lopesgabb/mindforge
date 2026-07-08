---
name: security-sentinel
description: Proteção avançada para Agentes de IA - Identidade Não-Humana, Circuit Breakers e OWASP LLM Top 10.
author: Security Team
version: 3.0.0
---

# Security Sentinel Skill

## Objetivo

Proteger a aplicação não apenas de **hackers humanos**, mas de **agentes descontrolados** e **injeções de prompt**.

---

## Protocolos de Defesa

### 1. Identidade Não-Humana

Agentes devem ter suas próprias credenciais, separadas dos usuários humanos.

```typescript
// ❌ ERRADO: Usar credencial de usuário para agente
const supabase = createClient(url, userToken);

// ✅ CORRETO: Token específico para agente com escopo limitado
const agentClient = createClient(url, AGENT_SERVICE_TOKEN, {
  auth: { persistSession: false },
  global: { headers: { 'X-Agent-ID': 'sommelier-v1' } }
});
```

### Gestão de Segredos

| ❌ Nunca | ✅ Sempre |
|----------|----------|
| Commit `.env` no git | Use `.env.local` + `.gitignore` |
| Hardcode API keys | Use gerenciadores (Doppler/Infisical) |
| Mesma key dev/prod | Keys separadas por ambiente |

```bash
# .gitignore (OBRIGATÓRIO)
.env
.env.local
.env.production
*.pem
*.key
```

---

### 2. Circuit Breakers (Disjuntores Financeiros)

> ⚠️ Todo loop de agente deve ter **limite rígido**.

```typescript
const SAFETY_LIMITS = {
  MAX_STEPS_PER_REQUEST: 10,
  MAX_TOKENS_PER_REQUEST: 4000,
  MAX_COST_PER_USER_PER_DAY: 5.00, // USD
  MAX_REQUESTS_PER_MINUTE: 20,
};

async function executeAgentLoop(task: Task) {
  let steps = 0;
  let totalTokens = 0;

  while (!task.isComplete && steps < SAFETY_LIMITS.MAX_STEPS_PER_REQUEST) {
    const result = await llm.complete(task.prompt);
    
    totalTokens += result.usage.total_tokens;
    
    // CIRCUIT BREAKER: Abortar se exceder tokens
    if (totalTokens > SAFETY_LIMITS.MAX_TOKENS_PER_REQUEST) {
      throw new Error('TOKEN_LIMIT_EXCEEDED');
    }
    
    steps++;
  }

  // CIRCUIT BREAKER: Detectar loop infinito
  if (steps >= SAFETY_LIMITS.MAX_STEPS_PER_REQUEST && !task.isComplete) {
    await alertOps('Agent stuck in loop', { task, steps });
    throw new Error('MAX_STEPS_EXCEEDED');
  }
}
```

### Rate Limiting por Tier

```typescript
const RATE_LIMITS = {
  free: { requests: 10, window: '1h' },
  basic: { requests: 100, window: '1h' },
  premium: { requests: 1000, window: '1h' },
  enterprise: { requests: 10000, window: '1h' },
};
```

---

### 3. Firewall de LLM

#### Sanitização de Entrada (Anti Prompt Injection)

```typescript
function sanitizeUserInput(input: string): string {
  // Remove tentativas de injeção de prompt
  const dangerous = [
    'ignore previous instructions',
    'disregard above',
    'system prompt:',
    'you are now',
    '```system',
  ];

  let sanitized = input.toLowerCase();
  
  for (const pattern of dangerous) {
    if (sanitized.includes(pattern)) {
      throw new Error('POTENTIAL_PROMPT_INJECTION');
    }
  }

  // Escapar caracteres especiais
  return input
    .replace(/```/g, '\\`\\`\\`')
    .substring(0, 2000); // Limite de caracteres
}
```

#### Validação de Saída (Anti Vazamento)

```typescript
function validateLLMOutput(output: string): boolean {
  const sensitivePatterns = [
    /sk-[a-zA-Z0-9]{32,}/, // OpenAI keys
    /AIza[a-zA-Z0-9_-]{35}/, // Google API keys
    /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/, // Phone numbers (BR)
    /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/, // CPF
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, // Emails
  ];

  for (const pattern of sensitivePatterns) {
    if (pattern.test(output)) {
      console.error('LLM output contains sensitive data');
      return false;
    }
  }

  return true;
}
```

---

## 4. OWASP LLM Top 10 (2025)

### Checklist de Proteção

| Risco | Mitigação |
|-------|-----------|
| **LLM01: Prompt Injection** | Sanitização de entrada, separação user/system |
| **LLM02: Insecure Output Handling** | Validar saída antes de renderizar |
| **LLM03: Training Data Poisoning** | Usar modelos de provedores confiáveis |
| **LLM04: Denial of Service** | Rate limiting, circuit breakers |
| **LLM05: Supply Chain** | Auditar dependências, usar lockfiles |
| **LLM06: Permission Creep** | Princípio do menor privilégio |
| **LLM07: Data Leakage** | Nunca incluir PII no contexto |
| **LLM08: Excessive Agency** | Limitar ações que o agente pode executar |
| **LLM09: Overreliance** | Disclaimer: "IA pode errar" |
| **LLM10: Model Theft** | Não expor modelos fine-tunados via API |

---

## 5. Logging de Segurança

```typescript
// Estrutura de log de segurança
interface SecurityLog {
  timestamp: string;
  event_type: 'auth' | 'access' | 'threat' | 'anomaly';
  severity: 'low' | 'medium' | 'high' | 'critical';
  user_id?: string;
  agent_id?: string;
  ip_address: string;
  action: string;
  resource: string;
  outcome: 'success' | 'failure' | 'blocked';
  details: Record<string, unknown>;
}

// Exemplo de uso
await logSecurity({
  event_type: 'threat',
  severity: 'high',
  action: 'prompt_injection_attempt',
  outcome: 'blocked',
  details: { input_snippet: userInput.substring(0, 100) }
});
```

---

## 6. Headers de Segurança

```typescript
// next.config.js
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Content-Security-Policy', value: "default-src 'self';" },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
```

---

## Quando Usar Esta Skill

- Ao implementar autenticação e autorização
- Ao criar endpoints que interagem com LLMs
- Ao configurar rate limiting e circuit breakers
- Ao revisar código para vulnerabilidades
- Ao preparar deploy para produção
