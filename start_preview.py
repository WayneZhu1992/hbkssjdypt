"""Start a detached preview process that survives the initiating terminal."""
from pathlib import Path
import subprocess
import sys
import time
import urllib.request

ROOT = Path(__file__).resolve().parent
URL = 'http://127.0.0.1:8765/'


def available():
    try:
        with urllib.request.urlopen(URL, timeout=2) as response:
            return '跨省数据调用平台' in response.read().decode('utf-8')
    except (OSError, UnicodeError):
        return False


if __name__ == '__main__':
    if not available():
        with (ROOT / 'preview-server.log').open('ab') as log:
            process = subprocess.Popen(
                [sys.executable, str(ROOT / 'preview_server.py')],
                cwd=ROOT, stdin=subprocess.DEVNULL, stdout=log, stderr=log,
                start_new_session=True,
            )
        for _ in range(30):
            if available():
                (ROOT / 'preview-server.pid').write_text(str(process.pid))
                break
            if process.poll() is not None:
                raise SystemExit('预览服务启动失败，请查看 preview-server.log')
            time.sleep(0.1)
        else:
            raise SystemExit('预览服务尚未就绪，请查看 preview-server.log')
    print(URL)
