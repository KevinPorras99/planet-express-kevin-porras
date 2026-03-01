"""
encrypt_env.py — Encrypts backend/.env using AES-256 (Fernet + PBKDF2HMAC).
Output: backend/.env.enc with format  salt_hex:ciphertext_base64
"""

import os
import sys
import getpass
import base64

try:
    from cryptography.fernet import Fernet
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    from cryptography.hazmat.primitives import hashes
except ImportError:
    print("[ERROR] La librería 'cryptography' no está instalada.")
    print("        Ejecuta:  pip install cryptography")
    sys.exit(1)

ENV_PATH = os.path.join("backend", ".env")
ENC_PATH = os.path.join("backend", ".env.enc")

MIN_PASSWORD_LEN = 8
PBKDF2_ITERATIONS = 480_000  # OWASP 2023 recommendation for SHA-256


def derive_key(password: str, salt: bytes) -> bytes:
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=PBKDF2_ITERATIONS,
    )
    return base64.urlsafe_b64encode(kdf.derive(password.encode()))


def main():
    print("=" * 55)
    print("  encrypt_env.py — Cifrado de backend/.env")
    print("=" * 55)

    # ── Verificar que el archivo fuente existe ──────────────
    if not os.path.isfile(ENV_PATH):
        print(f"\n[ERROR] No se encontró '{ENV_PATH}'.")
        sys.exit(1)

    # ── Solicitar y validar contraseña ──────────────────────
    print()
    while True:
        password = getpass.getpass("Ingresa la contraseña: ")
        if len(password) < MIN_PASSWORD_LEN:
            print(f"[AVISO] La contraseña debe tener al menos {MIN_PASSWORD_LEN} caracteres. Intenta de nuevo.\n")
            continue

        confirm = getpass.getpass("Confirma la contraseña: ")
        if password != confirm:
            print("[AVISO] Las contraseñas no coinciden. Intenta de nuevo.\n")
            continue

        break

    # ── Generar salt aleatorio y derivar clave ──────────────
    salt = os.urandom(16)
    key = derive_key(password, salt)
    fernet = Fernet(key)

    # ── Leer y cifrar el archivo ────────────────────────────
    with open(ENV_PATH, "rb") as f:
        plaintext = f.read()

    ciphertext = fernet.encrypt(plaintext)

    # ── Guardar: salt_hex:ciphertext ────────────────────────
    salt_hex = salt.hex()
    output = f"{salt_hex}:{ciphertext.decode()}"

    with open(ENC_PATH, "w", encoding="utf-8") as f:
        f.write(output)

    print()
    print(f"[OK] Archivo cifrado guardado en '{ENC_PATH}'.")
    print()
    print("  *** ADVERTENCIA ***")
    print(f"  Puedes eliminar '{ENV_PATH}' del repositorio y agregarlo a .gitignore.")
    print("  Nunca subas el archivo .env ni la contraseña a control de versiones.")
    print("=" * 55)


if __name__ == "__main__":
    main()
