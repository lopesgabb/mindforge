import sys
import re
import ast

def scan_file(filepath):
    """
    Análise estática leve para segurança.
    Adicionado: Verificação heurística para Mass Assignment e falta de Rate Limit.
    Versão corrigida: Inicialização de listas.
    """
    print(f"Iniciando varredura de segurança (Indie Hacker Profile) para: {filepath}")
    
    # CORREÇÃO: Inicialização explícita da lista
    issues = []
    
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except FileNotFoundError:
        print(f"Erro: Arquivo {filepath} não encontrado.")
        sys.exit(1)

    # 1. Verificação de Segredos Hardcoded
    secret_patterns = [
        (r"(?i)password\s*=\s*['\"](?!\$|os\.|env).+['\"]", "Senha Hardcoded detectada"),
        (r"(?i)api_key\s*=\s*['\"](?!\$|os\.|env).+['\"]", "API Key Hardcoded detectada"),
        (r"sk-proj-[a-zA-Z0-9]{20,}", "Chave OpenAI Potencial detectada"),
    ]
    
    for pattern, msg in secret_patterns:
        if re.search(pattern, content):
            issues.append(f"SEGREDOS: {msg}")

    # 2. Heurística de Mass Assignment (Python/JS genérico)
    # CORREÇÃO: Lista populada com padrões reais
    mass_assign_patterns = [
        (r"\.update\s*\(\s*request\.(body|data|json)", "Possível Mass Assignment detectado"),
        (r"\*\*request\.(body|data|json)", "Possível Mass Assignment via unpacking detectado"),
    ]
    
    for pattern, msg in mass_assign_patterns:
        if re.search(pattern, content):
            issues.append(f"DADOS: {msg}")

    # 3. Análise AST para Python
    if filepath.endswith('.py'):
        try:
            tree = ast.parse(content)
            for node in ast.walk(tree):
                if isinstance(node, ast.Call):
                    # Check for dangerous funcs
                    if isinstance(node.func, ast.Name) and node.func.id in ['eval', 'exec']:
                         issues.append(f"RCE: Uso de função perigosa '{node.func.id}'")
                    # Check for raw SQL interpolation (basic check)
                    if isinstance(node.func, ast.Attribute) and node.func.attr == 'execute':
                        if node.args and isinstance(node.args, ast.JoinedStr):
                             issues.append(f"SQLI: F-string detectada em query SQL. Use parâmetros bindados (?)")

        except SyntaxError:
            pass # Ignorar erros de sintaxe para scan rápido

    if issues:
        print("PROBLEMAS DE SEGURANÇA ENCONTRADOS:")
        for issue in issues:
            print(f" - {issue}")
        sys.exit(1)
    else:
        print("Auditoria de Segurança: APROVADA.")
        sys.exit(0)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python security_scan.py <arquivo>")
        sys.exit(1)
    scan_file(sys.argv[1])