"""
decrypt_env.py — Decrypts backend/.env.enc and restores backend/.env.
Installs 'cryptography' automatically if it is not available.
"""

import os
import sys
import getpass
import subprocess
import base64


def install_cryptography():
    print("[INFO] Instalando la librería 'cryptography'...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "cryptography"])
    print("[OK] Librería instalada correctamente.\n")


try:
    from cryptography.fernet import Fernet, InvalidToken
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    from cryptography.hazmat.primitives import hashes
except ImportError:
    install_cryptography()
    from cryptography.fernet import Fernet, InvalidToken
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    from cryptography.hazmat.primitives import hashes


ENV_PATH = os.path.join("backend", ".env")
ENC_PATH = os.path.join("backend", ".env.enc")

PBKDF2_ITERATIONS = 480_000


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
    print("  decrypt_env.py — Restauración de backend/.env")
    print("=" * 55)

    # ── Verificar que el archivo cifrado existe ─────────────
    if not os.path.isfile(ENC_PATH):
        print(f"\n[ERROR] No se encontró '{ENC_PATH}'.")
        print("        Ejecuta primero encrypt_env.py para generar el archivo cifrado.")
        sys.exit(1)

    # ── Advertir si backend/.env ya existe ─────────────────
    if os.path.isfile(ENV_PATH):
        print(f"\n[AVISO] '{ENV_PATH}' ya existe y será sobreescrito.")
        answer = input("        ¿Deseas continuar? [s/N]: ").strip().lower()
        if answer not in ("s", "si", "sí", "y", "yes"):
            print("[INFO] Operación cancelada.")
            sys.exit(0)

    # ── Leer archivo cifrado ────────────────────────────────
    with open(ENC_PATH, "r", encoding="utf-8") as f:
        raw = f.read().strip()

    try:
        salt_hex, ciphertext_str = raw.split(":", 1)
        salt = bytes.fromhex(salt_hex)
        ciphertext = ciphertext_str.encode()
    except Exception:
        print("\n[ERROR] El archivo '.env.enc' tiene un formato inválido o está corrupto.")
        sys.exit(1)

    # ── Solicitar contraseña y descifrar ───────────────────
    print()
    password = getpass.getpass("Ingresa la contraseña: ")

    key = derive_key(password, salt)
    fernet = Fernet(key)

    try:
        plaintext = fernet.decrypt(ciphertext)
    except InvalidToken:
        print()
        print("[ERROR] Contraseña incorrecta o archivo corrupto.")
        print("        Verifica la contraseña e inténtalo de nuevo.")
        sys.exit(1)

    # ── Escribir backend/.env ───────────────────────────────
    with open(ENV_PATH, "wb") as f:
        f.write(plaintext)

    print()
    print(f"[OK] '{ENV_PATH}' restaurado correctamente.")
    print("=" * 55)


if __name__ == "__main__":
    main()
