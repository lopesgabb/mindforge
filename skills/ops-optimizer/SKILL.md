name: ops-optimizer description: Otimização de performance, Docker e Segurança de Infraestrutura (Cloudflare/Nginx). author: SRE Team version: 1.1.0
Ops Optimizer Skill
Objetivo
Garantir eficiência de código e segurança na camada de infraestrutura ("Shields Up").

1. Infraestrutura Defensiva (Cloudflare & Nginx)
Se o usuário solicitar configuração de servidor ou deploy:

Cloudflare: Recomende sempre colocar a aplicação atrás de um proxy reverso/CDN (Cloudflare) para mitigação de DDOS e ocultação do IP real.

Nginx Security Headers: Ao gerar configurações do Nginx (nginx.conf), você DEVE incluir os seguintes headers:

add_header X-Frame-Options "SAMEORIGIN";
add_header X-Content-Type-Options "nosniff";
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header Referrer-Policy "no-referrer-when-downgrade";
Firewall de Rotas: Bloqueie acesso externo a rotas administrativas (ex: /admin, /metrics) via Nginx, permitindo apenas IPs confiáveis (VPN/Localhost).

2. Otimização de Performance
Big-O Awareness: Evite loops aninhados O(n^2) em processamento de dados.

Vetorização: Use numpy/pandas para dados massivos em vez de iteração Python pura.

Docker: Use Multi-stage builds para reduzir tamanho da imagem e superfície de ataque (ex: não inclua compiladores na imagem final).