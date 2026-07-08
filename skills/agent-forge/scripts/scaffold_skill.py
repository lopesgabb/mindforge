import sys
import os
import shutil

def scaffold_skill(skill_name):
    # Definir caminhos
    base_path = f".agent/skills/{skill_name}"
    template_path = ".agent/skills/agent-forge/templates/LEVEL5_SKILL_TEMPLATE.md"
    
    # Estrutura de pastas do Padrão Nível 5
    directories = [
        f"{base_path}/scripts",
        f"{base_path}/resources",
        f"{base_path}/examples"
    ]

    print(f"🔨 Forjando nova skill: {skill_name}...")

    # 1. Criar Diretórios
    for directory in directories:
        try:
            os.makedirs(directory, exist_ok=True)
            # Criar.gitkeep para garantir que pastas vazias subam pro git
            with open(f"{directory}/.gitkeep", "w") as f:
                pass
            print(f"✅ Diretório criado: {directory}")
        except OSError as e:
            print(f"❌ Erro ao criar diretório {directory}: {e}")
            sys.exit(1)

    # 2. Criar SKILL.md a partir do Template
    try:
        target_skill_file = f"{base_path}/SKILL.md"
        
        if os.path.exists(template_path):
            with open(template_path, 'r') as src, open(target_skill_file, 'w') as dst:
                content = src.read().replace('{{SKILL_NAME}}', skill_name)
                dst.write(content)
            print(f"✅ SKILL.md gerado em: {target_skill_file}")
        else:
            # Fallback se o template não existir
            with open(target_skill_file, 'w') as f:
                f.write(f"---\nname: {skill_name}\ndescription: Nova skill gerada pelo Agent Forge.\n---\n\n# {skill_name}\n\nTODO: Definir objetivo.")
            print(f"⚠️ Template não encontrado. SKILL.md básico gerado.")

    except Exception as e:
        print(f"❌ Erro ao gerar SKILL.md: {e}")
        sys.exit(1)

    print(f"🚀 Skill '{skill_name}' pronta para configuração!")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python scaffold_skill.py <nome-da-skill>")
        sys.exit(1)
    
    scaffold_skill(sys.argv[1])