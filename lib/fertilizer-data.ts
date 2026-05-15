import { RandomForest, type DataPoint } from "./random-forest"

// ============================================================
// Interface & Constants
// ============================================================
export interface FertilizerRecord {
  sicaklik: number
  nem: number
  islaklik: number
  toprakTuru: string
  mahsulTuru: string
  nitrojen: number
  potasyum: number
  fosfor: number
  gubreIsmi: string
  sehir: string
}

export const TOPRAK_TURLERI = [
  "Killi",
  "Kumlu",
  "Kırmızı",
  "Siyah",
  "Tınlı",
  "Kırmızı Kumlu",
] as const

export const MAHSUL_TURLERI = [
  "Arpa",
  "Baklagiller",
  "Buğday",
  "Çeltik",
  "Darı",
  "Mısır",
  "Pamuk",
  "Şeker Kamışı",
  "Tütün",
  "Yağlı Tohumlar",
  "Yer Fıstığı",
] as const

export const SEHIRLER = ["Adana", "Ankara", "Burdur"] as const

export const GUBRE_ISIMLERI = [
  "10-26-26",
  "14-35-14",
  "17-17-17",
  "20-20",
  "28-28",
  "DAP",
  "Üre",
] as const

export const GUBRE_ACIKLAMALARI: Record<string, string> = {
  "10-26-26": "Fosfor ve potasyum ağırlıklı gübre. Kök gelişimi ve meyve kalitesini artırır.",
  "14-35-14": "Yüksek fosfor içerikli gübre. Çiçeklenme ve tohum oluşumunu destekler.",
  "17-17-17": "Dengeli NPK gübresi. Genel amaçlı beslenme için idealdir.",
  "20-20": "Azot ve fosfor dengeli gübre. Vejetatif büyüme ve kök gelişimi için uygundur.",
  "28-28": "Yüksek azot ve fosfor gübresi. Hızlı büyüme dönemleri için önerilir.",
  "DAP": "Diamonyum Fosfat. Ekim zamanı temel gübre olarak kullanılır.",
  "Üre": "Yüksek azot içerikli gübre (%46 N). Yaprak gelişimi ve yeşil aksamı güçlendirir.",
}

// ============================================================
// LabelEncoder – Matches sklearn.preprocessing.LabelEncoder
// Alphabetical ordering just like sklearn
// ============================================================
class LabelEncoder {
  private classes: string[] = []
  private map: Record<string, number> = {}

  fit(values: string[]): void {
    this.classes = [...new Set(values)].sort()
    this.map = {}
    this.classes.forEach((v, i) => {
      this.map[v] = i
    })
  }

  transform(value: string): number {
    return this.map[value] ?? 0
  }

  getClasses(): string[] {
    return this.classes
  }
}

// ============================================================
// StandardScaler – Matches sklearn.preprocessing.StandardScaler
// z = (x - mean) / std
// ============================================================
class StandardScaler {
  private means: number[] = []
  private stds: number[] = []

  fit(data: number[][]): void {
    const n = data.length
    const d = data[0].length
    this.means = new Array(d).fill(0)
    this.stds = new Array(d).fill(0)

    for (let j = 0; j < d; j++) {
      let sum = 0
      for (let i = 0; i < n; i++) sum += data[i][j]
      this.means[j] = sum / n

      let varSum = 0
      for (let i = 0; i < n; i++) varSum += (data[i][j] - this.means[j]) ** 2
      this.stds[j] = Math.sqrt(varSum / n) || 1
    }
  }

  transform(row: number[]): number[] {
    return row.map((v, i) => (v - this.means[i]) / this.stds[i])
  }

  transformBatch(data: number[][]): number[][] {
    return data.map((row) => this.transform(row))
  }
}

// ============================================================
// Raw CSV data (original 200 rows from the dataset)
// ============================================================
const RAW_DATA = `32;60;33;Killi;Yağlı Tohumlar;12;0;9;20-20;Adana
35;67;28;Kumlu;Baklagiller;8;7;31;14-35-14;Burdur
31;62;63;Killi;Pamuk;11;12;15;17-17-17;Ankara
35;64;44;Kırmızı;Arpa;11;0;36;DAP;Ankara
28;62;58;Siyah;Buğday;36;0;0;Üre;Ankara
29;55;56;Siyah;Şeker Kamışı;10;0;14;20-20;Ankara
31;67;56;Killi;Pamuk;8;10;30;14-35-14;Ankara
30;60;44;Tınlı;Mısır;21;0;18;28-28;Ankara
30;60;48;Killi;Yağlı Tohumlar;8;10;31;14-35-14;Adana
31;69;31;Kırmızı;Çeltik;12;0;40;DAP;Adana
29;55;32;Kırmızı;Yer Fıstığı;41;0;0;Üre;Adana
29;58;56;Siyah;Şeker Kamışı;9;7;33;14-35-14;Ankara
26;52;47;Kırmızı;Mısır;23;0;20;28-28;Ankara
30;60;40;Kumlu;Darı;15;0;40;DAP;Ankara
26;50;35;Siyah;Buğday;23;0;19;28-28;Burdur
31;56;53;Siyah;Şeker Kamışı;12;14;13;17-17-17;Burdur
26;57;38;Killi;Tütün;21;0;22;28-28;Ankara
28;55;54;Killi;Pamuk;9;10;30;14-35-14;Ankara
32;58;37;Killi;Tütün;22;0;23;28-28;Ankara
30;60;27;Tınlı;Tütün;4;17;17;10-26-26;Ankara
29;58;50;Tınlı;Şeker Kamışı;12;0;37;DAP;Ankara
29;60;51;Kumlu;Mısır;13;14;14;17-17-17;Ankara
31;53;31;Siyah;Şeker Kamışı;14;13;12;17-17-17;Adana
30;55;31;Tınlı;Pamuk;9;10;30;14-35-14;Burdur
29;58;56;Kumlu;Darı;14;0;36;DAP;Adana
25;50;49;Tınlı;Pamuk;36;0;0;Üre;Burdur
29;58;61;Siyah;Pamuk;11;0;38;DAP;Adana
36;68;47;Tınlı;Buğday;9;19;20;10-26-26;Adana
29;58;43;Siyah;Buğday;24;0;22;28-28;Ankara
32;65;37;Kırmızı;Çeltik;14;0;39;DAP;Burdur
29;60;28;Siyah;Pamuk;12;0;40;DAP;Burdur
34;64;34;Tınlı;Tütün;22;0;20;28-28;Ankara
31;62;48;Kumlu;Mısır;13;14;14;17-17-17;Burdur
28;65;35;Kırmızı;Yağlı Tohumlar;41;0;0;Üre;Adana
28;60;52;Tınlı;Darı;23;0;22;28-28;Adana
35;68;39;Kumlu;Yağlı Tohumlar;10;0;13;20-20;Burdur
31;58;63;Kırmızı;Pamuk;11;0;10;20-20;Ankara
31;54;34;Kumlu;Arpa;22;0;21;28-28;Adana
30;60;40;Kumlu;Darı;10;0;15;20-20;Ankara
30;61;41;Tınlı;Darı;38;0;0;Üre;Burdur
30;57;44;Kumlu;Buğday;23;0;23;28-28;Adana
32;62;27;Tınlı;Tütün;5;18;20;10-26-26;Adana
29;59;35;Kırmızı;Tütün;22;0;23;28-28;Burdur
28;59;31;Killi;Darı;40;0;0;Üre;Ankara
31;63;48;Siyah;Yer Fıstığı;13;0;37;DAP;Burdur
30;55;49;Kırmızı;Pamuk;12;0;13;20-20;Adana
31;54;35;Kumlu;Mısır;15;14;11;17-17-17;Burdur
30;60;52;Siyah;Şeker Kamışı;13;0;10;20-20;Ankara
31;62;52;Killi;Pamuk;12;12;15;17-17-17;Burdur
35;64;43;Siyah;Şeker Kamışı;12;0;12;20-20;Ankara
35;63;45;Kırmızı;Yağlı Tohumlar;12;0;39;DAP;Ankara
30;64;41;Kumlu;Yer Fıstığı;41;0;0;Üre;Ankara
26;52;33;Tınlı;Baklagiller;14;0;12;20-20;Ankara
30;60;38;Kırmızı;Arpa;13;0;39;DAP;Adana
28;55;33;Kumlu;Darı;9;0;10;20-20;Adana
31;63;44;Kumlu;Darı;23;0;18;28-28;Burdur
25;62;52;Killi;Pamuk;14;13;12;17-17-17;Adana
27;52;44;Siyah;Şeker Kamışı;13;13;13;17-17-17;Burdur
32;64;39;Kırmızı;Şeker Kamışı;12;0;9;20-20;Burdur
31;55;52;Kumlu;Mısır;12;13;12;17-17-17;Burdur
26;52;60;Siyah;Şeker Kamışı;9;0;14;20-20;Burdur
38;72;60;Kırmızı Kumlu;Şeker Kamışı;35;0;0;Üre;Burdur
26;54;32;Tınlı;Baklagiller;12;0;11;20-20;Adana
30;58;36;Siyah;Darı;13;0;41;DAP;Burdur
29;56;46;Tınlı;Tütün;4;17;15;10-26-26;Burdur
29;51;51;Kumlu;Mısır;14;15;15;17-17-17;Burdur
33;65;29;Kumlu;Baklagiller;9;7;30;14-35-14;Ankara
31;62;52;Kumlu;Mısır;12;14;14;17-17-17;Burdur
30;60;29;Kumlu;Şeker Kamışı;12;0;41;DAP;Burdur
29;52;39;Kumlu;Arpa;10;11;13;17-17-17;Ankara
30;64;63;Siyah;Pamuk;14;0;38;DAP;Adana
35;66;50;Kırmızı;Arpa;12;0;37;DAP;Ankara
31;65;37;Tınlı;Darı;37;0;0;Üre;Adana
27;59;48;Kırmızı;Pamuk;14;0;40;DAP;Adana
31;59;37;Kırmızı;Tütün;21;0;22;28-28;Adana
27;53;35;Tınlı;Baklagiller;13;0;13;20-20;Adana
29;58;40;Killi;Yer Fıstığı;24;0;23;28-28;Ankara
30;58;46;Tınlı;Çeltik;7;10;25;14-35-14;Burdur
32;63;61;Tınlı;Pamuk;7;9;29;14-35-14;Burdur
26;52;31;Kırmızı;Yer Fıstığı;14;0;41;DAP;Adana
30;59;45;Kumlu;Baklagiller;22;0;21;28-28;Ankara
30;54;42;Kırmızı;Yer Fıstığı;14;0;37;DAP;Adana
33;63;44;Kırmızı;Çeltik;5;18;18;10-26-26;Ankara
25;52;63;Kırmızı;Pamuk;11;0;10;20-20;Ankara
29;59;29;Tınlı;Tütün;12;17;16;10-26-26;Burdur
33;68;44;Tınlı;Buğday;13;17;18;10-26-26;Ankara
32;65;51;Siyah;Şeker Kamışı;12;14;14;17-17-17;Burdur
30;64;32;Kumlu;Şeker Kamışı;11;0;38;DAP;Burdur
36;60;43;Siyah;Darı;15;0;41;DAP;Ankara
35;54;44;Kumlu;Yağlı Tohumlar;12;0;14;20-20;Ankara
29;58;34;Siyah;Yağlı Tohumlar;10;7;30;14-35-14;Ankara
32;62;30;Killi;Şeker Kamışı;38;0;0;Üre;Ankara
34;57;45;Tınlı;Pamuk;37;0;0;Üre;Adana
28;54;26;Killi;Mısır;10;9;29;14-35-14;Ankara
28;54;33;Tınlı;Çeltik;9;9;30;14-35-14;Ankara
26;50;31;Siyah;Yer Fıstığı;14;13;12;17-17-17;Adana
36;68;62;Kırmızı;Pamuk;15;0;40;DAP;Burdur
29;58;36;Tınlı;Çeltik;9;8;30;14-35-14;Ankara
36;66;42;Siyah;Darı;10;0;38;DAP;Adana
29;57;35;Tınlı;Pamuk;9;10;29;14-35-14;Adana
28;62;38;Kumlu;Arpa;12;11;14;17-17-17;Burdur
27;57;57;Kırmızı;Pamuk;10;0;10;20-20;Ankara
25;51;41;Siyah;Şeker Kamışı;12;10;15;17-17-17;Adana
31;62;46;Tınlı;Mısır;22;0;22;28-28;Ankara
35;66;34;Kumlu;Darı;15;0;37;DAP;Burdur
30;62;40;Kumlu;Arpa;11;11;15;17-17-17;Ankara
34;65;53;Kırmızı;Şeker Kamışı;13;14;12;17-17-17;Ankara
31;66;53;Kumlu;Buğday;14;0;39;DAP;Ankara
26;51;27;Kumlu;Arpa;14;13;12;17-17-17;Adana
31;65;45;Siyah;Şeker Kamışı;13;0;10;20-20;Ankara
26;55;39;Siyah;Tütün;10;17;16;10-26-26;Ankara
29;56;41;Siyah;Çeltik;40;0;0;Üre;Ankara
31;60;37;Kumlu;Çeltik;12;0;9;20-20;Adana
29;57;55;Siyah;Şeker Kamışı;12;13;13;17-17-17;Ankara
27;53;34;Kırmızı;Yağlı Tohumlar;40;0;0;Üre;Adana
33;70;33;Kırmızı;Yer Fıstığı;14;0;38;DAP;Burdur
27;55;45;Kumlu;Arpa;12;12;13;17-17-17;Ankara
34;65;40;Tınlı;Tütün;23;0;20;28-28;Ankara
31;62;49;Kumlu;Mısır;12;15;12;17-17-17;Ankara
28;53;38;Kumlu;Arpa;6;16;18;10-26-26;Adana
27;57;37;Kırmızı;Mısır;23;0;20;28-28;Adana
29;60;50;Tınlı;Çeltik;8;10;27;14-35-14;Ankara
30;59;33;Kırmızı;Yağlı Tohumlar;40;0;0;Üre;Ankara
29;61;37;Killi;Darı;37;0;0;Üre;Adana
26;52;36;Killi;Yağlı Tohumlar;13;0;11;20-20;Ankara
25;50;44;Siyah;Buğday;23;0;19;28-28;Adana
31;52;53;Siyah;Şeker Kamışı;11;14;13;17-17-17;Ankara
36;69;42;Kırmızı;Arpa;7;9;28;14-35-14;Burdur
27;55;43;Kırmızı;Çeltik;6;17;20;10-26-26;Adana
32;64;31;Siyah;Tütün;10;18;17;10-26-26;Ankara
28;50;39;Kumlu;Arpa;23;0;21;28-28;Ankara
30;54;31;Kırmızı;Yağlı Tohumlar;40;0;0;Üre;Burdur
34;64;37;Tınlı;Çeltik;38;0;0;Üre;Adana
32;60;56;Tınlı;Şeker Kamışı;13;0;37;DAP;Adana
26;55;37;Kumlu;Çeltik;13;0;9;20-20;Burdur
31;56;58;Siyah;Yer Fıstığı;12;14;12;17-17-17;Adana
34;65;29;Kumlu;Şeker Kamışı;11;0;37;DAP;Burdur
34;55;37;Killi;Darı;37;0;0;Üre;Burdur
30;59;28;Tınlı;Tütün;6;17;16;10-26-26;Adana
29;57;42;Tınlı;Arpa;21;0;26;28-28;Burdur
32;56;48;Kumlu;Arpa;12;18;19;10-26-26;Adana
31;52;51;Kumlu;Mısır;12;15;12;17-17-17;Adana
35;67;39;Siyah;Tütün;10;0;36;DAP;Adana
29;64;46;Killi;Çeltik;38;0;0;Üre;Adana
29;56;48;Kumlu;Arpa;10;11;14;17-17-17;Adana
31;59;53;Tınlı;Baklagiller;36;0;0;Üre;Adana
36;66;43;Siyah;Darı;15;0;41;DAP;Burdur
27;56;35;Tınlı;Baklagiller;14;0;12;20-20;Adana
31;65;47;Kumlu;Buğday;36;0;0;Üre;Adana
29;56;37;Siyah;Tütün;12;17;16;10-26-26;Burdur
27;53;49;Tınlı;Darı;36;0;0;Üre;Adana
35;67;56;Siyah;Pamuk;8;9;29;14-35-14;Burdur
32;60;26;Siyah;Pamuk;7;9;30;14-35-14;Ankara
31;64;60;Tınlı;Pamuk;7;9;29;14-35-14;Burdur
26;53;46;Kumlu;Arpa;6;18;15;10-26-26;Ankara
34;65;31;Tınlı;Tütün;23;0;21;28-28;Burdur
32;56;48;Tınlı;Buğday;11;18;17;10-26-26;Adana
34;62;53;Kırmızı;Şeker Kamışı;13;14;12;17-17-17;Adana
29;58;55;Kırmızı;Şeker Kamışı;13;0;9;20-20;Adana
28;54;25;Killi;Mısır;9;10;30;14-35-14;Burdur
25;52;39;Kumlu;Arpa;21;0;19;28-28;Adana
31;62;44;Tınlı;Arpa;21;0;28;28-28;Adana
31;62;46;Killi;Pamuk;8;8;31;14-35-14;Adana
31;60;45;Killi;Çeltik;24;0;22;28-28;Burdur
34;63;41;Kumlu;Yağlı Tohumlar;10;0;10;20-20;Adana
29;62;44;Kırmızı;Çeltik;9;17;19;10-26-26;Adana
26;50;37;Kırmızı;Baklagiller;24;0;19;28-28;Burdur
31;65;28;Tınlı;Tütün;8;18;19;10-26-26;Adana
32;63;31;Kırmızı;Çeltik;6;18;17;10-26-26;Adana
26;52;35;Kumlu;Mısır;37;0;0;Üre;Burdur
35;70;61;Kumlu;Buğday;39;0;0;Üre;Ankara
26;59;34;Tınlı;Tütün;6;17;17;10-26-26;Adana
27;61;40;Killi;Çeltik;23;0;23;28-28;Ankara
30;64;53;Siyah;Şeker Kamışı;7;9;31;14-35-14;Adana
30;63;39;Kırmızı;Darı;40;0;0;Üre;Burdur
32;60;30;Tınlı;Baklagiller;13;0;14;20-20;Ankara
30;58;53;Siyah;Şeker Kamışı;12;0;10;20-20;Adana
30;60;47;Tınlı;Buğday;13;0;14;20-20;Ankara
31;62;35;Kırmızı;Tütün;22;0;20;28-28;Adana
29;57;32;Tınlı;Baklagiller;41;0;0;Üre;Ankara
27;60;37;Tınlı;Baklagiller;11;0;13;20-20;Ankara
32;64;34;Killi;Yer Fıstığı;23;0;22;28-28;Burdur
29;61;41;Killi;Çeltik;24;0;19;28-28;Ankara
28;54;40;Tınlı;Çeltik;10;10;30;14-35-14;Burdur
31;60;33;Kırmızı;Yer Fıstığı;15;0;38;DAP;Burdur
28;57;57;Kırmızı;Şeker Kamışı;12;0;10;20-20;Burdur
28;56;34;Tınlı;Tütün;5;18;16;10-26-26;Adana
29;53;32;Tınlı;Tütün;4;18;16;10-26-26;Ankara
27;59;45;Kırmızı;Yağlı Tohumlar;39;0;0;Üre;Burdur
31;66;35;Kumlu;Darı;10;0;15;20-20;Adana
34;66;37;Kumlu;Çeltik;13;0;12;20-20;Burdur
26;56;32;Kumlu;Mısır;15;14;11;17-17-17;Burdur
31;61;54;Killi;Pamuk;8;10;30;14-35-14;Ankara
29;53;42;Tınlı;Şeker Kamışı;12;0;36;DAP;Ankara
31;55;43;Tınlı;Şeker Kamışı;11;0;35;DAP;Adana
29;62;50;Siyah;Şeker Kamışı;13;15;14;17-17-17;Ankara
30;59;44;Tınlı;Buğday;11;0;10;20-20;Burdur
32;62;33;Tınlı;Tütün;38;0;0;Üre;Ankara
33;57;38;Kumlu;Mısır;37;0;0;Üre;Burdur`

// ============================================================
// Parse CSV
// ============================================================
function parseData(): FertilizerRecord[] {
  return RAW_DATA.trim().split("\n").map((line) => {
    const p = line.split(";")
    return {
      sicaklik: parseInt(p[0]),
      nem: parseInt(p[1]),
      islaklik: parseInt(p[2]),
      toprakTuru: p[3],
      mahsulTuru: p[4],
      nitrojen: parseInt(p[5]),
      potasyum: parseInt(p[6]),
      fosfor: parseInt(p[7]),
      gubreIsmi: p[8],
      sehir: p[9],
    }
  })
}

export function getAllData(): FertilizerRecord[] {
  return parseData()
}

// ============================================================
// Synthetic Data Generation  (matches Python notebook exactly)
// SMOTE-like interpolation between same-class samples
// ============================================================
function seededRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return s / 2147483647
  }
}

function generateSyntheticData(records: FertilizerRecord[], nSamples: number, seed: number = 42): FertilizerRecord[] {
  const rand = seededRandom(seed)
  const classes = [...new Set(records.map((r) => r.gubreIsmi))]
  const synthetic: FertilizerRecord[] = []

  for (let i = 0; i < nSamples; i++) {
    const targetClass = classes[Math.floor(rand() * classes.length)]
    const subset = records.filter((r) => r.gubreIsmi === targetClass)

    if (subset.length < 2) {
      synthetic.push({ ...subset[0] })
      continue
    }

    const row1 = subset[Math.floor(rand() * subset.length)]
    const row2 = subset[Math.floor(rand() * subset.length)]
    const alpha = rand()

    synthetic.push({
      sicaklik: Math.round(row1.sicaklik * alpha + row2.sicaklik * (1 - alpha)),
      nem: Math.round(row1.nem * alpha + row2.nem * (1 - alpha)),
      islaklik: Math.round(row1.islaklik * alpha + row2.islaklik * (1 - alpha)),
      nitrojen: Math.round(row1.nitrojen * alpha + row2.nitrojen * (1 - alpha)),
      potasyum: Math.round(row1.potasyum * alpha + row2.potasyum * (1 - alpha)),
      fosfor: Math.round(row1.fosfor * alpha + row2.fosfor * (1 - alpha)),
      toprakTuru: row1.toprakTuru,
      mahsulTuru: row1.mahsulTuru,
      gubreIsmi: targetClass,
      sehir: ["Burdur", "Ankara", "Adana"][Math.floor(rand() * 3)],
    })
  }
  return synthetic
}

// ============================================================
// Model Training Pipeline (mirrors Python notebook)
//
// Steps:
//   1. Generate 1000 synthetic samples (SMOTE-like)
//   2. LabelEncoder for Toprak Turu, Mahsul Turu, Sehir
//   3. StandardScaler for numeric columns
//   4. Train RandomForest(n_estimators=100, random_state=42)
//   5. Evaluate on original (real) data
// ============================================================

let modelInstance: RandomForest | null = null
let modelAccuracy: number | null = null
let trainedScaler: StandardScaler | null = null
let leToprak: LabelEncoder | null = null
let leMahsul: LabelEncoder | null = null
let leSehir: LabelEncoder | null = null

const NUMERIC_COLS = ["sicaklik", "nem", "islaklik", "nitrojen", "potasyum", "fosfor"] as const

function recordToRawNumericArray(r: FertilizerRecord): number[] {
  return [r.sicaklik, r.nem, r.islaklik, r.nitrojen, r.potasyum, r.fosfor]
}

function buildFeatureVector(
  r: FertilizerRecord | PredictionInput,
  scaler: StandardScaler,
  toprakEnc: LabelEncoder,
  mahsulEnc: LabelEncoder,
  sehirEnc: LabelEncoder,
): number[] {
  const islaklik = "islaklik" in r ? (r as FertilizerRecord).islaklik : (r as PredictionInput).islaklik
  const numericRaw = [
    r.sicaklik,
    r.nem,
    islaklik,
    r.nitrojen,
    r.potasyum,
    r.fosfor,
  ]
  const scaled = scaler.transform(numericRaw)
  return [
    ...scaled,
    toprakEnc.transform(r.toprakTuru),
    mahsulEnc.transform(r.mahsulTuru),
    sehirEnc.transform(r.sehir),
  ]
}

function getModel(): RandomForest {
  if (modelInstance) return modelInstance

  const originalData = getAllData()

  // Step 1: Generate 1000 synthetic training samples
  const syntheticData = generateSyntheticData(originalData, 1000, 42)

  // Step 2: Fit LabelEncoders (alphabetical, like sklearn)
  leToprak = new LabelEncoder()
  leMahsul = new LabelEncoder()
  leSehir = new LabelEncoder()

  leToprak.fit(syntheticData.map((r) => r.toprakTuru))
  leMahsul.fit(syntheticData.map((r) => r.mahsulTuru))
  leSehir.fit(syntheticData.map((r) => r.sehir))

  // Step 3: Fit StandardScaler on synthetic numeric columns
  trainedScaler = new StandardScaler()
  trainedScaler.fit(syntheticData.map(recordToRawNumericArray))

  // Step 4: Build training DataPoints
  const trainDataPoints: DataPoint[] = syntheticData.map((r) => ({
    features: buildFeatureVector(r, trainedScaler!, leToprak!, leMahsul!, leSehir!),
    label: r.gubreIsmi,
  }))

  // Step 5: Train Random Forest (100 trees, matching notebook)
  // numFeaturesToConsider = sqrt(9) ~ 3
  modelInstance = new RandomForest(100, 15, 2, 3)
  modelInstance.train(trainDataPoints)

  // Step 6: Evaluate on original real data (like notebook)
  const testDataPoints: DataPoint[] = originalData.map((r) => ({
    features: buildFeatureVector(r, trainedScaler!, leToprak!, leMahsul!, leSehir!),
    label: r.gubreIsmi,
  }))
  modelAccuracy = modelInstance.evaluate(testDataPoints)

  return modelInstance
}

export function getModelAccuracy(): number {
  getModel()
  return modelAccuracy ?? 0
}

// ============================================================
// Public API
// ============================================================
export interface PredictionInput {
  sicaklik: number
  nem: number
  islaklik: number
  nitrojen: number
  potasyum: number
  fosfor: number
  toprakTuru: string
  mahsulTuru: string
  sehir: string
}

export interface PredictionResult {
  gubreIsmi: string
  confidence: number
  topMatches: { gubre: string; score: number }[]
  modelAccuracy: number
  algorithm: string
}

export function predict(input: PredictionInput): PredictionResult {
  const model = getModel()
  const features = buildFeatureVector(
    input,
    trainedScaler!,
    leToprak!,
    leMahsul!,
    leSehir!,
  )
  const result = model.predict(features)

  const topMatches = Object.entries(result.votes)
    .map(([gubre, score]) => ({ gubre, score: score / 100 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)

  return {
    gubreIsmi: result.label,
    confidence: result.confidence,
    topMatches,
    modelAccuracy: getModelAccuracy(),
    algorithm: "Random Forest (100 ağaç)",
  }
}
