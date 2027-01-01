// K4 : hypothese "substitution periodique facon K1/K2 + une transposition".
// Pour chaque transposition candidate T, on calcule la cle implicite aux 24
// positions connues et on verifie si elle est periodique (p = 1..16), dans les
// deux ordres possibles (substitution puis transposition, ou l'inverse).
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define N 97
#define PMAX 16

static char CT[N + 1];
static int npos = 0, pos[32];
static char pl[32];
static const char *ALPH[2] = {"ABCDEFGHIJKLMNOPQRSTUVWXYZ", "KRYPTOSABCDEFGHIJLMNQUVWXZ"};
static const char *AN[2] = {"std", "KRYPTOS"};
static const char *KN[3] = {"Vigenere", "Beaufort", "Variante"};
static int IDX[2][26], cidx[2][N], pidx[2][32];
static long long ntests = 0, nhits = 0;
static char label[512];
static int lazy_w = 0, lazy_dir = 0;
static const int *lazy_ord = NULL;

static void print_label(void) {
    if (lazy_w) {
        printf("colonnes w=%d sens=%s ordre=", lazy_w, lazy_dir ? "bas-haut" : "haut-bas");
        for (int i = 0; i < lazy_w; i++) printf("%d%s", lazy_ord[i], i + 1 < lazy_w ? "," : "");
    } else
        fputs(label, stdout);
}

// T[i] = position dans le chiffre de la lettre claire numero i
static void test1(const int *T, const char *suffix) {
    ntests++;
    for (int a = 0; a < 2; a++)
        for (int k = 0; k < 3; k++) {
            int ks[32];
            for (int n = 0; n < npos; n++) {
                int c = cidx[a][T[pos[n]]], p = pidx[a][n];
                ks[n] = k == 0 ? (c - p + 26) % 26 : k == 1 ? (c + p) % 26 : (p - c + 26) % 26;
            }
            for (int model = 0; model < 2; model++)
                for (int p = 1; p <= PMAX; p++) {
                    int key[PMAX], ok = 1, distinct = 0;
                    for (int r = 0; r < p; r++) key[r] = -1;
                    for (int n = 0; n < npos; n++) {
                        int r = (model == 0 ? pos[n] : T[pos[n]]) % p;
                        if (key[r] < 0) { key[r] = ks[n]; distinct++; }
                        else if (key[r] != ks[n]) { ok = 0; break; }
                    }
                    if (ok) {
                        nhits++;
                        printf("HIT ");
                        print_label();
                        printf("%s | alph=%s %s | %s | p=%d contraintes=%d cle=", suffix, AN[a], KN[k],
                               model == 0 ? "subst puis transpo" : "transpo puis subst", p, npos - distinct);
                        for (int r = 0; r < p; r++) putchar(key[r] < 0 ? '?' : ALPH[a][key[r]]);
                        putchar('\n');
                    }
                }
        }
}

static void test(const int *T) {
    int inv[N];
    test1(T, "");
    for (int i = 0; i < N; i++) inv[T[i]] = i;
    test1(inv, " [inverse]");
}

// ecriture en lignes de largeur w, lecture des colonnes dans l'ordre ord
static void columnar(int w, const int *ord, int dir, int *T) {
    int out = 0, rows = (N + w - 1) / w;
    for (int k = 0; k < w; k++) {
        int c = ord[k];
        if (!dir) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) T[i] = out++; } }
        else      { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = out++; } }
    }
}

static int next_perm(int *a, int n) {
    int i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i < 0) return 0;
    int j = n - 1;
    while (a[j] <= a[i]) j--;
    int t = a[i]; a[i] = a[j]; a[j] = t;
    for (int l = i + 1, r = n - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; }
    return 1;
}

static void add_crib(int start1, const char *w) {
    for (int i = 0; w[i]; i++) { pos[npos] = start1 - 1 + i; pl[npos] = w[i]; npos++; }
}

static const char *WORDS[] = {
    "KRYPTOS", "PALIMPSEST", "ABSCISSA", "BERLIN", "CLOCK", "BERLINCLOCK", "EAST", "NORTHEAST",
    "EASTNORTHEAST", "SHADOW", "SHADOWFORCES", "LUCID", "MEMORY", "LUCIDMEMORY", "DIGETAL",
    "INTERPRETATIT", "VIRTUALLY", "INVISIBLE", "VIRTUALLYINVISIBLE", "TISYOURPOSITION", "ILLUSION",
    "IQLUSION", "UNDERGROUND", "UNDERGRUUND", "DESPERATELY", "DESPARATLY", "LAYERTWO", "IDBYROWS",
    "XLAYERTWO", "WELTZEITUHR", "MENGENLEHREUHR", "ALEXANDERPLATZ", "URANIA", "TUTANKHAMUN",
    "HOWARDCARTER", "CARTER", "CANDLE", "LANGLEY", "WEBSTER", "WILLIAMWEBSTER", "SANBORN",
    "JIMSANBORN", "SCHEIDT", "EDSCHEIDT", "CENTRALINTELLIGENCEAGENCY", "CIA", "CHECKPOINTCHARLIE",
    "COMPASS", "LODESTONE", "MAGNETIC", "MORSE", "QUARTZ", "EGYPT", "CAIRO", "NILE", "ENIGMA",
    "SECRET", "HIDDEN", "CIPHER", "CRYPTOS", "WHATSTHEPOINT", "POINT", "MESSAGE", "DELIVER", "WALL",
    "BERLINWALL", "REUNIFICATION", "NOVEMBER", "NINETEENEIGHTYNINE", NULL};

static int R[49][4][N];

int main(int argc, char **argv) {
    if (argc < 3 || strlen(argv[1]) != N) { fprintf(stderr, "usage: k4 CT basic | col wmin wmax dir\n"); return 1; }
    strcpy(CT, argv[1]);
    add_crib(22, "EAST"); add_crib(26, "NORTHEAST"); add_crib(64, "BERLIN"); add_crib(70, "CLOCK");
    for (int a = 0; a < 2; a++) {
        for (int i = 0; i < 26; i++) IDX[a][ALPH[a][i] - 'A'] = i;
        for (int j = 0; j < N; j++) cidx[a][j] = IDX[a][CT[j] - 'A'];
        for (int n = 0; n < npos; n++) pidx[a][n] = IDX[a][pl[n] - 'A'];
    }
    int T[N], ordLR[97], ordRL[97];

    if (!strcmp(argv[2], "col")) {
        int wmin = atoi(argv[3]), wmax = atoi(argv[4]), dir = atoi(argv[5]);
        static int ord[16];
        for (int w = wmin; w <= wmax; w++) {
            for (int i = 0; i < w; i++) ord[i] = i;
            lazy_w = w; lazy_dir = dir; lazy_ord = ord;
            do { columnar(w, ord, dir, T); test(T); } while (next_perm(ord, w));
        }
        lazy_w = 0;
        printf("colonnes w=%d..%d sens=%d : %lld permutations testees, %lld compatibles\n", wmin, wmax, dir, ntests, nhits);
        return 0;
    }

    long long t0;
    // 1. decimations affines (dont identite, decalages, renversement)
    t0 = ntests;
    for (int a = 1; a < N; a++)
        for (int b = 0; b < N; b++) {
            for (int i = 0; i < N; i++) T[i] = (a * i + b) % N;
            snprintf(label, sizeof label, "affine a=%d b=%d", a, b);
            test1(T, "");
        }
    printf("affines: %lld\n", ntests - t0);

    // 2. lecture en colonnes simple (= rotation de grille), toutes largeurs
    t0 = ntests;
    for (int w = 2; w <= 96; w++) {
        for (int i = 0; i < w; i++) { ordLR[i] = i; ordRL[i] = w - 1 - i; }
        for (int m = 0; m < 4; m++) {
            columnar(w, (m & 1) ? ordRL : ordLR, m >> 1, T);
            if (w <= 48) memcpy(R[w][m], T, sizeof T);
            snprintf(label, sizeof label, "rotation simple w=%d mode=%d", w, m);
            test(T);
        }
    }
    printf("rotations simples: %lld\n", ntests - t0);

    // 3. double rotation facon K3
    t0 = ntests;
    for (int w1 = 2; w1 <= 48; w1++) for (int m1 = 0; m1 < 4; m1++)
        for (int w2 = 2; w2 <= 48; w2++) for (int m2 = 0; m2 < 4; m2++) {
            for (int i = 0; i < N; i++) T[i] = R[w2][m2][R[w1][m1][i]];
            snprintf(label, sizeof label, "double rotation w1=%d m1=%d w2=%d m2=%d", w1, m1, w2, m2);
            test(T);
        }
    printf("doubles rotations: %lld\n", ntests - t0);

    // 4. rail fence
    t0 = ntests;
    for (int r = 2; r <= 48; r++) {
        int cyc = 2 * (r - 1);
        for (int off = 0; off < cyc; off++) {
            int out = 0;
            for (int row = 0; row < r; row++)
                for (int i = 0; i < N; i++) { int x = (i + off) % cyc; if ((x < r ? x : cyc - x) == row) T[i] = out++; }
            snprintf(label, sizeof label, "rail fence r=%d off=%d", r, off);
            test(T);
        }
    }
    printf("rail fence: %lld\n", ntests - t0);

    // 5. boustrophedons et renversements par blocs
    t0 = ntests;
    for (int w = 2; w <= 97; w++) {
        for (int ph = 0; ph < 2; ph++) {
            for (int i = 0; i < N; i++) {
                int row = i / w, col = i % w, len = (row * w + w <= N) ? w : N - row * w;
                T[i] = ((row & 1) == ph) ? i : row * w + (len - 1 - col);
            }
            snprintf(label, sizeof label, "boustrophedon lignes w=%d ph=%d", w, ph);
            test(T);
        }
        for (int i = 0; i < N; i++) {
            int row = i / w, col = i % w, len = (row * w + w <= N) ? w : N - row * w;
            T[i] = row * w + (len - 1 - col);
        }
        snprintf(label, sizeof label, "renversement par blocs w=%d", w);
        test1(T, "");
        if (w > 96) continue;
        int rows = (N + w - 1) / w;
        for (int lr = 0; lr < 2; lr++) for (int ph = 0; ph < 2; ph++) {
            int out = 0;
            for (int k = 0; k < w; k++) {
                int c = lr ? w - 1 - k : k;
                if ((k & 1) == ph) { for (int r = 0; r < rows; r++) { int i = r * w + c; if (i < N) T[i] = out++; } }
                else               { for (int r = rows - 1; r >= 0; r--) { int i = r * w + c; if (i < N) T[i] = out++; } }
            }
            snprintf(label, sizeof label, "boustrophedon colonnes w=%d lr=%d ph=%d", w, lr, ph);
            test(T);
        }
    }
    printf("boustrophedons/blocs: %lld\n", ntests - t0);

    // 6. transposition a cle, mots lies a la sculpture
    t0 = ntests;
    for (int wi = 0; WORDS[wi]; wi++) {
        const char *word = WORDS[wi];
        int w = (int)strlen(word), ord[64], used[64];
        if (w < 2 || w > 60) continue;
        for (int a = 0; a < 2; a++) {
            memset(used, 0, sizeof used);
            for (int k = 0; k < w; k++) {
                int best = -1;
                for (int c = 0; c < w; c++)
                    if (!used[c] && (best < 0 || IDX[a][word[c] - 'A'] < IDX[a][word[best] - 'A'])) best = c;
                ord[k] = best; used[best] = 1;
            }
            for (int dir = 0; dir < 2; dir++) {
                columnar(w, ord, dir, T);
                snprintf(label, sizeof label, "colonnes cle=%s ordre-alph=%s sens=%d", word, AN[a], dir);
                test(T);
            }
        }
    }
    printf("colonnes a mot-cle: %lld\n", ntests - t0);
    printf("basic: %lld permutations testees, %lld compatibles\n", ntests, nhits);
    return 0;
}
