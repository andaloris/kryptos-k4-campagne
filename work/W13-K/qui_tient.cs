// qui_tient.cs (session principale, 18/12) : dit quel programme tient un fichier ouvert. Lecture seule, n'arrete rien.
// Utilise le gestionnaire de redemarrage de Windows (rstrtmgr.dll : RmStartSession, RmRegisterResources, RmGetList).
// Compiler : csc.exe /nologo /optimize+ /platform:x64 /out:qui_tient.exe qui_tient.cs
// Usage    : qui_tient.exe <chemin du fichier>      Sortie : une ligne par programme (numero, nom, heure de lancement).
using System; using System.Runtime.InteropServices; using System.Diagnostics;
class Q {
  [StructLayout(LayoutKind.Sequential)] struct RM_UNIQUE_PROCESS { public int dwProcessId; public System.Runtime.InteropServices.ComTypes.FILETIME ProcessStartTime; }
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct RM_PROCESS_INFO {
    public RM_UNIQUE_PROCESS Process;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 256)] public string strAppName;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 64)] public string strServiceShortName;
    public int ApplicationType; public uint AppStatus; public uint TSSessionId; [MarshalAs(UnmanagedType.Bool)] public bool bRestartable; }
  [DllImport("rstrtmgr.dll", CharSet = CharSet.Unicode)] static extern int RmStartSession(out uint h, int flags, string key);
  [DllImport("rstrtmgr.dll")] static extern int RmEndSession(uint h);
  [DllImport("rstrtmgr.dll", CharSet = CharSet.Unicode)] static extern int RmRegisterResources(uint h, uint nFiles, string[] files, uint nApps, [In] RM_UNIQUE_PROCESS[] apps, uint nSvc, string[] svc);
  [DllImport("rstrtmgr.dll")] static extern int RmGetList(uint h, out uint needed, ref uint n, [In, Out] RM_PROCESS_INFO[] apps, ref uint reasons);
  static int Main(string[] a) {
    if (a.Length < 1) { Console.WriteLine("usage : qui_tient.exe <fichier>"); return 2; }
    uint h; int r = RmStartSession(out h, 0, Guid.NewGuid().ToString("N")); if (r != 0) { Console.WriteLine("RmStartSession : erreur " + r); return 1; }
    try {
      r = RmRegisterResources(h, 1, new[] { a[0] }, 0, null, 0, null); if (r != 0) { Console.WriteLine("RmRegisterResources : erreur " + r); return 1; }
      uint needed = 0, n = 0, reasons = 0; r = RmGetList(h, out needed, ref n, null, ref reasons);
      if (r == 0 && needed == 0) { Console.WriteLine("aucun programme ne tient ce fichier"); return 0; }
      var apps = new RM_PROCESS_INFO[needed]; n = needed; r = RmGetList(h, out needed, ref n, apps, ref reasons);
      if (r != 0) { Console.WriteLine("RmGetList : erreur " + r); return 1; }
      for (int i = 0; i < n; i++) { string st = "?", nm = "?"; try { var p = Process.GetProcessById(apps[i].Process.dwProcessId); nm = p.ProcessName; st = p.StartTime.ToString("dd/MM HH:mm:ss"); } catch { }
        Console.WriteLine("numero " + apps[i].Process.dwProcessId + " ; programme " + nm + " ; application \"" + apps[i].strAppName + "\" ; lance le " + st); }
      return 0;
    } finally { RmEndSession(h); }
  }
}
