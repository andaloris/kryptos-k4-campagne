// Sonde OpenCL : la Radeon est-elle utilisable depuis C# sans rien installer (OpenCL.dll du pilote AMD) ?
// Liste les plateformes et peripheriques, compile un noyau d'essai, le lance et mesure un debit.
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

static class CL {
    const string DLL = "OpenCL.dll";
    [DllImport(DLL)] public static extern int clGetPlatformIDs(uint n, [Out] IntPtr[] p, out uint np);
    [DllImport(DLL)] public static extern int clGetPlatformInfo(IntPtr p, uint name, IntPtr size, byte[] val, out IntPtr ret);
    [DllImport(DLL)] public static extern int clGetDeviceIDs(IntPtr p, ulong type, uint n, [Out] IntPtr[] d, out uint nd);
    [DllImport(DLL)] public static extern int clGetDeviceInfo(IntPtr d, uint name, IntPtr size, byte[] val, out IntPtr ret);
    [DllImport(DLL)] public static extern IntPtr clCreateContext(IntPtr props, uint n, IntPtr[] d, IntPtr cb, IntPtr ud, out int err);
    [DllImport(DLL)] public static extern IntPtr clCreateCommandQueue(IntPtr ctx, IntPtr d, ulong props, out int err);
    [DllImport(DLL, CharSet = CharSet.Ansi)] public static extern IntPtr clCreateProgramWithSource(IntPtr ctx, uint count, string[] src, IntPtr[] lens, out int err);
    [DllImport(DLL, CharSet = CharSet.Ansi)] public static extern int clBuildProgram(IntPtr prog, uint n, IntPtr[] d, string opts, IntPtr cb, IntPtr ud);
    [DllImport(DLL)] public static extern int clGetProgramBuildInfo(IntPtr prog, IntPtr d, uint name, IntPtr size, byte[] val, out IntPtr ret);
    [DllImport(DLL, CharSet = CharSet.Ansi)] public static extern IntPtr clCreateKernel(IntPtr prog, string name, out int err);
    [DllImport(DLL)] public static extern IntPtr clCreateBuffer(IntPtr ctx, ulong flags, IntPtr size, IntPtr host, out int err);
    [DllImport(DLL)] public static extern int clSetKernelArg(IntPtr k, uint idx, IntPtr size, ref IntPtr val);
    [DllImport(DLL)] public static extern int clSetKernelArg(IntPtr k, uint idx, IntPtr size, ref uint val);
    [DllImport(DLL)] public static extern int clEnqueueNDRangeKernel(IntPtr q, IntPtr k, uint dim, IntPtr[] off, IntPtr[] gsz, IntPtr[] lsz, uint nw, IntPtr wl, IntPtr ev);
    [DllImport(DLL)] public static extern int clEnqueueReadBuffer(IntPtr q, IntPtr buf, uint blocking, IntPtr off, IntPtr size, IntPtr ptr, uint nw, IntPtr wl, IntPtr ev);
    [DllImport(DLL)] public static extern int clFinish(IntPtr q);

    static string Info(IntPtr h, uint name, bool dev) {
        byte[] b = new byte[512]; IntPtr ret;
        int e = dev ? clGetDeviceInfo(h, name, (IntPtr)b.Length, b, out ret) : clGetPlatformInfo(h, name, (IntPtr)b.Length, b, out ret);
        return e != 0 ? "(err " + e + ")" : Encoding.ASCII.GetString(b, 0, Math.Max(0, (int)ret - 1));
    }
    static ulong InfoU64(IntPtr d, uint name) { byte[] b = new byte[8]; IntPtr ret; clGetDeviceInfo(d, name, (IntPtr)8, b, out ret); return BitConverter.ToUInt64(b, 0); }

    const string SRC = @"
__kernel void bench(__global uint *out, const uint iters) {
    uint id = get_global_id(0);
    uint x = id * 2654435761u + 12345u, acc = 0;
    for (uint i = 0; i < iters; i++) {
        x = x * 1664525u + 1013904223u;
        uint a = (x >> 8) % 97u, b = (x >> 16) % 97u;
        if (((a * 7u + 3u) % 26u) == ((b * 7u + 3u) % 26u)) acc += a - b;
    }
    out[id] = acc;
}";

    static int Main() {
        IntPtr[] plats = new IntPtr[8]; uint np;
        int e = clGetPlatformIDs(8, plats, out np);
        Console.WriteLine("clGetPlatformIDs = {0}, plateformes = {1}", e, np);
        IntPtr gpu = IntPtr.Zero;
        for (int i = 0; i < np; i++) {
            Console.WriteLine("plateforme {0} : {1} | {2}", i, Info(plats[i], 0x0902, false), Info(plats[i], 0x0901, false));
            IntPtr[] devs = new IntPtr[8]; uint nd;
            if (clGetDeviceIDs(plats[i], 0xFFFFFFFF, 8, devs, out nd) != 0) continue;
            for (int j = 0; j < nd; j++) {
                ulong type = InfoU64(devs[j], 0x1000), mem = InfoU64(devs[j], 0x101F);
                Console.WriteLine("  peripherique {0} : {1} | type={2} | memoire={3:F1} Go | {4}", j, Info(devs[j], 0x102B, true), (type & 4) != 0 ? "GPU" : (type & 2) != 0 ? "CPU" : "autre", mem / 1073741824.0, Info(devs[j], 0x102F, true));
                if ((type & 4) != 0 && gpu == IntPtr.Zero) gpu = devs[j];
            }
        }
        if (gpu == IntPtr.Zero) { Console.WriteLine("AUCUN GPU OpenCL"); return 2; }
        int err;
        IntPtr ctx = clCreateContext(IntPtr.Zero, 1, new IntPtr[] { gpu }, IntPtr.Zero, IntPtr.Zero, out err);
        IntPtr q = clCreateCommandQueue(ctx, gpu, 0, out err);
        IntPtr prog = clCreateProgramWithSource(ctx, 1, new string[] { SRC }, null, out err);
        e = clBuildProgram(prog, 1, new IntPtr[] { gpu }, "", IntPtr.Zero, IntPtr.Zero);
        if (e != 0) { byte[] log = new byte[8192]; IntPtr ret; clGetProgramBuildInfo(prog, gpu, 0x1183, (IntPtr)log.Length, log, out ret); Console.WriteLine("compilation du noyau : erreur {0}\n{1}", e, Encoding.ASCII.GetString(log, 0, (int)ret)); return 3; }
        IntPtr k = clCreateKernel(prog, "bench", out err);
        int n = 1 << 20; uint iters = 2000;
        IntPtr buf = clCreateBuffer(ctx, 1 /*READ_WRITE*/, (IntPtr)(n * 4), IntPtr.Zero, out err);
        clSetKernelArg(k, 0, (IntPtr)IntPtr.Size, ref buf);
        clSetKernelArg(k, 1, (IntPtr)4, ref iters);
        uint[] res = new uint[n];
        GCHandle h = GCHandle.Alloc(res, GCHandleType.Pinned);
        Stopwatch sw = Stopwatch.StartNew();
        e = clEnqueueNDRangeKernel(q, k, 1, null, new IntPtr[] { (IntPtr)n }, null, 0, IntPtr.Zero, IntPtr.Zero);
        clFinish(q);
        double t = sw.Elapsed.TotalSeconds;
        int e2 = clEnqueueReadBuffer(q, buf, 1, IntPtr.Zero, (IntPtr)(n * 4), h.AddrOfPinnedObject(), 0, IntPtr.Zero, IntPtr.Zero);
        h.Free();
        // verification sur le CPU de quelques elements
        int bad = 0;
        for (int id = 0; id < 1000; id++) {
            uint x = unchecked((uint)id * 2654435761u + 12345u), acc = 0;
            for (uint i = 0; i < iters; i++) { x = unchecked(x * 1664525u + 1013904223u); uint a = (x >> 8) % 97u, b = (x >> 16) % 97u; if (((a * 7u + 3u) % 26u) == ((b * 7u + 3u) % 26u)) acc = unchecked(acc + a - b); }
            if (acc != res[id]) bad++;
        }
        Console.WriteLine("noyau : enqueue={0} lecture={1}, {2:F3} s pour {3:E2} iterations -> {4:F0} M iter/s ; verification CPU : {5} ecarts sur 1000", e, e2, t, (double)n * iters, (double)n * iters / t / 1e6, bad);
        return 0;
    }
}
