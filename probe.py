# Sonde materielle et logicielle pour la campagne K4.
# Lecture seule : n'installe rien, ne modifie rien. Ecrit env.json a cote de ce fichier.
import json, os, platform, shutil, subprocess, sys

def run(cmd, timeout=25):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, shell=isinstance(cmd, str))
        return (r.stdout or "").strip()[:4000] or (r.stderr or "").strip()[:1000]
    except Exception as e:
        return "ERR: %r" % (e,)

info = {
    "platform": platform.platform(),
    "machine": platform.machine(),
    "processor": platform.processor(),
    "cpu_logical": os.cpu_count(),
    "python": sys.version,
    "python_exe": sys.executable,
}

info["cpu_detail"] = run(["powershell", "-NoProfile", "-Command",
    "Get-CimInstance Win32_Processor | Select-Object Name,NumberOfCores,NumberOfLogicalProcessors | Format-List"])
info["ram_gb"] = run(["powershell", "-NoProfile", "-Command",
    "[math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory/1GB,1)"])
info["gpu_wmi"] = run(["powershell", "-NoProfile", "-Command",
    "Get-CimInstance Win32_VideoController | Select-Object Name,AdapterRAM,DriverVersion | Format-List"])
info["nvidia_smi"] = run(["nvidia-smi", "--query-gpu=name,memory.total,memory.used,driver_version,utilization.gpu",
                          "--format=csv,noheader"])

libs = {}
for name in ("numpy", "torch", "cupy", "numba", "pyopencl", "scipy"):
    try:
        m = __import__(name)
        libs[name] = getattr(m, "__version__", "?")
    except Exception as e:
        libs[name] = "absent (%s)" % type(e).__name__
info["libs"] = libs

try:
    import torch
    info["torch_cuda"] = bool(torch.cuda.is_available())
    if info["torch_cuda"]:
        info["torch_gpu"] = torch.cuda.get_device_name(0)
        info["torch_vram_gb"] = round(torch.cuda.get_device_properties(0).total_memory / 2**30, 1)
        info["torch_cuda_version"] = torch.version.cuda
except Exception as e:
    info["torch_cuda"] = "ERR: %r" % (e,)

try:
    from numba import cuda
    info["numba_cuda"] = bool(cuda.is_available())
except Exception as e:
    info["numba_cuda"] = "absent (%s)" % type(e).__name__

info["tools"] = {t: shutil.which(t) for t in ("gcc", "g++", "clang", "cl", "java", "javac", "wsl", "conda", "nvcc", "git")}
info["py_launcher"] = run("py -0p")
info["conda_envs"] = run("conda env list")
info["where_python"] = run("where python")

here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, "env.json"), "w", encoding="utf-8") as f:
    json.dump(info, f, indent=2, ensure_ascii=False)
print(json.dumps(info, indent=2, ensure_ascii=False))
print("\nOK : env.json ecrit dans", here)
