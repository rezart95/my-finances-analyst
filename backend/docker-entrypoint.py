"""
Container entrypoint: fix ownership of the CSV volume as root, then drop to the
unprivileged app user before starting the server.

The persistent volume mounted at /app/saved_files was created by older images that
ran as root, so the app user cannot write to it until it is chowned.
"""
import os
import pwd

APP_USER = "app"
SAVED_FILES = "/app/saved_files"

account = pwd.getpwnam(APP_USER)

if os.getuid() == 0:
    os.makedirs(SAVED_FILES, exist_ok=True)
    for root, dirs, files in os.walk(SAVED_FILES):
        for name in [root, *(os.path.join(root, d) for d in dirs), *(os.path.join(root, f) for f in files)]:
            os.lchown(name, account.pw_uid, account.pw_gid)
    os.setgroups([])
    os.setgid(account.pw_gid)
    os.setuid(account.pw_uid)

os.environ["HOME"] = account.pw_dir
os.execvp("uvicorn", ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"])
