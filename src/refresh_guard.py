"""Windows desktop refresh: one writer per data directory, stable read-only inputs."""
from pathlib import Path
import msvcrt
import time

def acquire(storage, timeout=45):
    storage.mkdir(parents=True, exist_ok=True)
    handle = (storage / '.refresh.lock').open('a+b')
    deadline = time.monotonic() + timeout
    while True:
        handle.seek(0)
        try:
            msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
            return handle
        except OSError:
            if time.monotonic() >= deadline:
                handle.close()
                raise SystemExit('已有刷新任务正在写入图鉴数据，请稍后重试。')
            time.sleep(.15)

class StableInputs:
    def __init__(self, root):
        self.root = root
        self.stamps = self.inventory()
        self.data = {p:p.read_bytes() for p in self.stamps}
        time.sleep(.30)
        self.verify()

    def inventory(self):
        stamps = {}
        for folder in [self.root, *sorted((self.root/'slots').glob('[0-9]'))]:
            files = [folder/'hunting_log_adf', *folder.glob('animal_population_*')]
            if folder == self.root:
                files.extend([folder/'trophy_lodges_adf',folder/'found_need_zones_adf',folder/'missions_missiondata_adf',
                              folder/'achievements_progress_missiondata_adf'])
            for p in files:
                if p.is_file():
                    stat = p.stat()
                    stamps[p] = (stat.st_size, stat.st_mtime_ns)
        return stamps

    def verify(self):
        if self.inventory()!=self.stamps or any(p.read_bytes()!=b for p,b in self.data.items()) or self.inventory()!=self.stamps:
            raise SystemExit('游戏正在保存，本次读取已取消，请等待保存结束后重试。')

