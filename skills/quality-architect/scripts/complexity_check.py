import sys
import ast

def check_complexity(filepath):
    """
    Analisa código Python para Complexidade Ciclomática.
    Falha se qualquer função tiver pontuação de complexidade > 10.
    Isso força o agente a escrever funções pequenas e testáveis.
    """
    print(f"Analisando complexidade para: {filepath}")
    with open(filepath, 'r') as f:
        try:
            tree = ast.parse(f.read())
        except SyntaxError:
            print("Erro de Sintaxe no arquivo.")
            sys.exit(1)

    fail = False
    
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            complexity = 1
            for child in ast.walk(node):
                # Conta pontos de ramificação
                if isinstance(child, (ast.If, ast.While, ast.For, ast.Assert, ast.ExceptHandler, ast.With, ast.Try)):
                    complexity += 1
                elif isinstance(child, ast.BoolOp):
                    complexity += len(child.values) - 1
            
            if complexity > 10:
                print(f"AVISO: Função '{node.name}' tem alta complexidade ({complexity}). Refatoração obrigatória (Limite: 10).")
                fail = True
            else:
                print(f"Função '{node.name}': OK ({complexity})")

    if fail:
        sys.exit(1)
    sys.exit(0)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(1)
    check_complexity(sys.argv)