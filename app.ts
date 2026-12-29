type Golongan = "III" | "IV";
type Ruang = "a" | "b" | "c" | "d" | "e";
type StatusPegawai = "PNS" | "CPNS";
type YaTidak = "ya" | "tidak";
type TableRow = [string, number, string?];

interface PresetValues {
  status: StatusPegawai;
  golongan: Golongan;
  ruang: Ruang;
  mkg: number;
  menikah: YaTidak;
  anak: number;
  serdik: YaTidak;
  layakTPG: YaTidak;
  hari: number;
}

interface Preset {
  name: string;
  values: PresetValues;
}

interface PerhitunganInput {
  status: StatusPegawai;
  golongan: Golongan;
  ruang: Ruang;
  mkg: number;
  menikah: boolean;
  jumlahAnak: number;
  serdik: boolean;
  layakTPG: boolean;
  hari: number;
  tarif: number;
  tertanggung: number;
  jabatan: number;
  grade: number;
}

interface HasilGaji {
  gajiAcuan: number;
  gajiPokok: number;
  tunjIstri: number;
  tunjAnak: number;
  jabatan: number;
  tpgLayak: boolean;
  nominalTPG: number;
  selisihTukin: number;
  tunjKinerja: number;
  tunjBeras: number;
  pembulatan: number;
  bruto: number;
  potIWP: number;
  potBPJS: number;
  tarifPotonganKhususTPG: number;
  potonganKhususTPG: number;
  totalPotongan: number;
  THP: number;
  uangMakan: number;
  tarifPajakUangMakan: number;
  taxUangMakan: number;
  netUangMakan: number;
  totalSemuaPotongan: number;
  totalPenerimaan: number;
  totalBruto: number;
}

// Data ditranskripsi dari tabel gaji pada gambar yang diberikan.
const TABEL_GAJI: Record<Golongan, Partial<Record<Ruang, number[]>>> = {
        III: {
          a: [
            2785700, 2873500, 2964000, 3057300, 3153600, 3252900, 3355400,
            3461100, 3570100, 3682500, 3798500, 3918100, 4041500, 4168800,
            4300100, 4435500, 4575200,
          ],
          b: [
            2903600, 2995000, 3089300, 3186600, 3287000, 3390500, 3497700,
            3607500, 3721100, 3838300, 3959200, 4083900, 4212500, 4345100,
            4482000, 4623100, 4768800,
          ],
          c: [
            3026400, 3121700, 3220000, 3321400, 3426000, 3533900, 3645200,
            3760100, 3878500, 4000600, 4126600, 4256600, 4390700, 4528900,
            4671600, 4818700, 4970500,
          ],
          d: [
            3154400, 3253700, 3356200, 3461900, 3571000, 3683400, 3799400,
            3919100, 4042500, 4169900, 4301200, 4436700, 4576400, 4720500,
            4869200, 5022500, 5180700,
          ],
        },
        IV: {
          a: [
            3287800, 3391400, 3498200, 3608400, 3722000, 3839200, 3960200,
            4084900, 4213500, 4346200, 4483100, 4624300, 4770000, 4920200,
            5075200, 5235000, 5399900,
          ],
          b: [
            3426900, 3534800, 3646200, 3761000, 3879500, 4001600, 4127700,
            4257700, 4391800, 4530100, 4672800, 4819900, 4971700, 5128300,
            5289800, 5456400, 5628300,
          ],
          c: [
            3571900, 3684400, 3800400, 3920100, 4043600, 4170900, 4302300,
            4437800, 4577500, 4721700, 4870400, 5023800, 5182000, 5345200,
            5513600, 5687200, 5866400,
          ],
          d: [
            3723000, 3840200, 3961200, 4085900, 4214600, 4347300, 4484300,
            4625500, 4771200, 4921400, 5076400, 5236300, 5401200, 5571400,
            5746800, 5927800, 6114500,
          ],
          e: [
            3880400, 4002700, 4128700, 4258700, 4392900, 4531200, 4673900,
            4821100, 4973000, 5129600, 5291600, 5457800, 5629700, 5807000,
            5989900, 6178600, 6373200,
          ],
        },
      };

      const TABEL_TUKIN: Record<number, number> = {
        1: 1968000, 2: 2089000, 3: 2216000, 4: 2350000, 5: 2493000,
        6: 2702000, 7: 2928000, 8: 3319000, 9: 3781000, 10: 4551000,
        11: 5183000, 12: 7271000, 13: 8562000, 14: 11670000, 15: 14721000,
        16: 20695000, 17: 29085000,
      };

      const NISAB_ZAKAT_PENGHASILAN_TAHUNAN = 91681728;
      const KADAR_ZAKAT_PENGHASILAN = 0.025;

      const TABEL_GRADE_GURU: Record<Golongan, Partial<Record<Ruang, number>>> = {
        III: {
          a: 8,
          b: 8,
          c: 9,
          d: 9,
        },
        IV: {
          a: 11,
          b: 11,
          c: 11,
          d: 13,
          e: 13,
        },
      };

      const $ = (id: string): any => document.getElementById(id);
      const rupiah = (n: number): string =>
        new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(Math.round(n));

      function getGradeGuru(golongan: Golongan, ruang: Ruang): number {
        const grade = TABEL_GRADE_GURU[golongan]?.[ruang];
        if (grade === undefined)
          throw new Error("Grade guru tidak tersedia untuk golongan/ruang ini.");
        return grade;
      }

      function hitungTanggunganBeras(menikah: boolean, jumlahAnak: number): number {
        return (
          1 + (menikah ? 1 : 0) + Math.min(2, Math.max(0, Math.floor(Number(jumlahAnak) || 0)))
        );
      }

      function hitungTunjanganJabatan(golongan: Golongan, sertifikasi: boolean): number {
        if (!sertifikasi) return 185000;
        if (golongan === "III") return 327000;
        if (golongan === "IV") return 389000;
        throw new Error("Golongan tidak valid untuk menghitung tunjangan jabatan.");
      }

      function getTarifUangMakan(golongan: Golongan): number {
        const tarifPerGolongan = { III: 37000, IV: 41000 };
        const tarif = tarifPerGolongan[golongan];
        if (tarif === undefined)
          throw new Error("Golongan tidak valid untuk menghitung tarif uang makan.");
        return tarif;
      }

      function getGajiPokok(golongan: Golongan, ruang: Ruang, mkg: number): number {
        const baris = TABEL_GAJI[golongan]?.[ruang];
        if (!baris)
          throw new Error("Kombinasi golongan dan ruang tidak tersedia.");
        if (!Number.isInteger(mkg) || mkg < 0 || mkg > 32 || mkg % 2 !== 0) {
          throw new Error("MKG harus genap antara 0 sampai 32 tahun.");
        }
        const gaji = baris[mkg / 2];
        if (gaji === undefined)
          throw new Error("Gaji pokok untuk MKG ini tidak tersedia.");
        return gaji;
      }

      function hitungGaji(p: PerhitunganInput): HasilGaji {
        const gajiAcuan = getGajiPokok(p.golongan, p.ruang, p.mkg);
        const faktorPembayaran = p.status === "CPNS" ? 0.8 : 1;
        const gajiPokok = gajiAcuan * faktorPembayaran;
        const tunjIstri = p.menikah ? gajiPokok * 0.1 : 0;
        const tunjAnak = gajiPokok * p.jumlahAnak * 0.02;
        const tukin = p.grade * faktorPembayaran;
        const tpgLayak = p.serdik && p.layakTPG;
        const nominalTPG = tpgLayak ? Math.max(0, gajiPokok) : 0;
        const selisihTukin = tpgLayak
          ? Math.max(0, tukin - nominalTPG)
          : 0;
        const tunjKinerja = tpgLayak
          ? nominalTPG + selisihTukin
          : tukin * 0.5;
        const tunjBeras = 72420 * p.tertanggung;
        const objekIWP = gajiPokok + tunjIstri + tunjAnak;
        const potIWP = Math.floor(objekIWP * 0.08);
        const objekBPJS =
          gajiPokok + tunjIstri + tunjAnak + p.grade + p.jabatan;
        const potBPJS = Math.floor(objekBPJS * 0.01);
        const tarifPotonganKhususTPG = p.golongan === "IV" ? 0.15 : 0.05;
        const potonganKhususTPG =
          tpgLayak
            ? Math.floor(gajiPokok * tarifPotonganKhususTPG)
            : 0;
        // Dasar pembulatan mencakup gaji dan tunjangan tetap, setelah IWP dan BPJS.
        const dasarPembulatan =
          gajiPokok +
          tunjIstri +
          tunjAnak +
          p.jabatan +
          tunjBeras -
          potIWP -
          potBPJS;
        // Tambahkan selisih agar dasar menjadi kelipatan Rp100 berikutnya (maksimal Rp99).
        const pembulatan =
          Math.ceil(dasarPembulatan / 100) * 100 - dasarPembulatan;
        const bruto =
          gajiPokok +
          tunjIstri +
          tunjAnak +
          p.jabatan +
          tunjBeras;
        const totalPotongan = potIWP + potBPJS;
        const THP =
          bruto + pembulatan + tunjKinerja - totalPotongan - potonganKhususTPG;
        const uangMakan = p.tarif * p.hari;
        const tarifPajakUangMakan = p.golongan === "IV" ? 0.15 : 0.05;
        const taxUangMakan = uangMakan * tarifPajakUangMakan;
        const netUangMakan = uangMakan - taxUangMakan;
        const totalSemuaPotongan =
          totalPotongan + potonganKhususTPG + taxUangMakan;
        const totalBruto = bruto + uangMakan + tunjKinerja + pembulatan;
        return {
          gajiAcuan,
          gajiPokok,
          tunjIstri,
          tunjAnak,
          jabatan: p.jabatan,
          tpgLayak,
          nominalTPG,
          selisihTukin,
          tunjKinerja,
          tunjBeras,
          pembulatan,
          bruto,
          potIWP,
          potBPJS,
          tarifPotonganKhususTPG,
          potonganKhususTPG,
          totalPotongan,
          THP,
          uangMakan,
          tarifPajakUangMakan,
          taxUangMakan,
          netUangMakan,
          totalSemuaPotongan,
          totalPenerimaan: THP + netUangMakan,
          totalBruto,
        };
      }

      function renderRows(target: string, rows: TableRow[]): void {
        $(target).innerHTML = rows
          .map(
            ([label, value, cls = ""]) =>
              `<tr class="${cls}"><td>${label}</td><td>${rupiah(value)}</td></tr>`,
          )
          .join("");
      }
      // Start Gaji 13 dan THR & Tahunan

      function renderBenefitEstimates(h: HasilGaji, p: PerhitunganInput): void {
        const faktorPembayaran = p.status === "CPNS" ? 0.8 : 1;
        const components: TableRow[] = [
          ["Gaji pokok", h.gajiPokok],
          ["Tunjangan keluarga", h.tunjIstri + h.tunjAnak],
          ["Tunjangan pangan", h.tunjBeras * faktorPembayaran],
          ["Tunjangan jabatan/umum", h.jabatan * faktorPembayaran],
          ...((h.tpgLayak
            ? [
                ["TPG (Tunjangan Profesi Guru)", h.nominalTPG],
                ["Selisih Tukin (Nominal Grade - TPG)", h.selisihTukin],
              ]
            : [["Tunjangan kinerja", h.tunjKinerja]]) as TableRow[]),
        ];
        const total = components.reduce((sum, [, value]) => sum + value, 0);
        const potensiTahunan = h.totalPenerimaan * 12 + total * 2;
        const memenuhiNisab =
          potensiTahunan >= NISAB_ZAKAT_PENGHASILAN_TAHUNAN;
        const estimasiZakat = memenuhiNisab
          ? potensiTahunan * KADAR_ZAKAT_PENGHASILAN
          : 0;
        const estimasiZakatBulanan = estimasiZakat / 12;

        $("thrAmount").textContent = rupiah(total);
        $("gaji13Amount").textContent = rupiah(total);
        $("annualPotential").textContent = rupiah(potensiTahunan);
        $("annualPotentialNote").textContent =
          `12 × ${rupiah(h.totalPenerimaan)} penerimaan bulanan + 2 × ${rupiah(total)} estimasi THR/Gaji ke-13.`;
        $("zakatEligibilityStatus").textContent = memenuhiNisab
          ? "Memenuhi nisab"
          : "Belum mencapai nisab";
        $("zakatEligibilityStatus").className = memenuhiNisab
          ? "eligibility-status eligible"
          : "eligibility-status not-eligible";
        $("zakatEligibilityNote").textContent = memenuhiNisab
          ? "Estimasi zakat dihitung 2,5% dari potensi penghasilan tahunan."
          : "Potensi penghasilan tahunan belum mencapai nisab zakat penghasilan BAZNAS.";
        renderRows("zakatEligibilityComponents", [
          ["Potensi penghasilan setahun", potensiTahunan],
          ["Nisab BAZNAS 2026", NISAB_ZAKAT_PENGHASILAN_TAHUNAN],
          ["Estimasi zakat (2,5%)", estimasiZakat, "total"],
          ["Estimasi zakat per bulan (jika dibayar bulanan)", estimasiZakatBulanan],
        ]);
        renderRows("thrComponents", [...components, ["Total estimasi", total, "total"]]);
        renderRows("gaji13Components", [
          ...components,
          ["Total estimasi", total, "total"],
        ]);
      }
// End Gaji 13 dan THR & Tahunan
      function renderSummaryBars(rows: TableRow[]): void {
        const maximum = Math.max(...rows.map(([, value]) => value), 1);
        $("ringkasanBar").innerHTML = rows
          .map(([label, value]) => {
            const percentage = maximum ? (value / maximum) * 100 : 0;
            return `
              <div class="summary-bar-row">
                <span class="summary-bar-label">${label}</span>
                <div class="summary-bar-track">
                  <div class="summary-bar-fill" style="width: ${percentage}%"></div>
                </div>
                <strong class="summary-bar-value">${rupiah(value)}</strong>
              </div>
            `;
          })
          .join("");
      }

      function renderChart(h: HasilGaji): void {
        const tunjangan =
          h.tunjIstri +
          h.tunjAnak +
          h.jabatan +
          h.tunjBeras +
          h.tunjKinerja +
          h.uangMakan +
          h.pembulatan;
        const values = {
          Gaji: h.gajiPokok,
          Tunjangan: tunjangan,
          Potongan: h.totalSemuaPotongan,
        };
        const totalChart = values.Gaji + values.Tunjangan + values.Potongan;
        const gajiPercentage = totalChart ? (values.Gaji / totalChart) * 100 : 0;
        const tunjanganPercentage = totalChart
          ? (values.Tunjangan / totalChart) * 100
          : 0;
        const gajiEnd = gajiPercentage;
        const tunjanganEnd = gajiEnd + tunjanganPercentage;

        $("pieTotal").textContent = rupiah(h.totalBruto);
        $("valueGaji").textContent = rupiah(values.Gaji);
        $("valueTunjangan").textContent = rupiah(values.Tunjangan);
        $("valuePotongan").textContent = rupiah(values.Potongan);
        $("pieChart").style.background =
          totalChart > 0
            ? `conic-gradient(
                #175cd3 0 ${gajiEnd}%,
                #079455 ${gajiEnd}% ${tunjanganEnd}%,
                #d92d20 ${tunjanganEnd}% 100%
              )`
            : "#edf1f5";
      }

      function ambilAngka(id: string): number {
        const n = Number($(id).value);
        if (!Number.isFinite(n) || n < 0)
          throw new Error("Periksa kembali input angka.");
        return n;
      }

      function jalankan() {
        $("error").textContent = "";
        try {
          const p: PerhitunganInput = {
            status: $("status").value as StatusPegawai,
            golongan: $("golongan").value as Golongan,
            ruang: $("ruang").value as Ruang,
            mkg: Number($("mkg").value),
            menikah: $("menikah").value === "ya",
            jumlahAnak: ambilAngka("anak"),
            serdik: $("serdik").value === "ya",
            layakTPG: $("layakTPG").value === "ya",
            hari: ambilAngka("hari"),
            tarif: getTarifUangMakan($("golongan").value),
            tertanggung: 0,
            jabatan: 0,
            grade: 0,
          };
          p.tertanggung = hitungTanggunganBeras(p.menikah, p.jumlahAnak);
          p.jabatan = hitungTunjanganJabatan(p.golongan, p.serdik);
          const grade = getGradeGuru(p.golongan, p.ruang);
          const nominalGrade = TABEL_TUKIN[grade];
          if (nominalGrade === undefined)
            throw new Error("Nominal tukin untuk grade ini tidak tersedia.");
          p.grade = nominalGrade;
          const h = hitungGaji(p);
          $("identitas").textContent =
            `${p.status} · ${p.golongan}/${p.ruang} · MKG ${p.mkg}`;
          $("total").textContent = rupiah(h.totalPenerimaan);
          // Start Gaji 13 dan THR & Tahunan
          renderBenefitEstimates(h, p);
        // End Gaji 13 dan THR & Tahunan
          renderChart(h);
          const penghasilanRows: TableRow[] = [
            ["Gaji pokok dibayarkan", h.gajiPokok],
            ["Tunjangan istri/suami", h.tunjIstri],
            ["Tunjangan anak", h.tunjAnak],
            ["Tunjangan jabatan", p.jabatan],
            ["Tunjangan beras", h.tunjBeras],
            ["Bruto", h.bruto, "total"],
            ["Uang makan bruto", h.uangMakan],
            ...((h.tpgLayak
              ? [
                  ["TPG (Tunjangan Profesi Guru)", h.nominalTPG],
                  [
                    "Selisih Tukin (Nominal Grade - TPG)",
                    h.selisihTukin,
                  ],
                ]
              : [["Tunjangan kinerja", h.tunjKinerja]]) as TableRow[]),
            ["Pembulatan", h.pembulatan],
            [
              h.tpgLayak
                ? "Bruto + Makan bruto + TPG + Selisih Tukin + Pembulatan"
                : "Bruto + Makan bruto + Tukin + Pembulatan",
              h.totalBruto,
              "total",
            ],
          ];
          renderRows("penghasilan", penghasilanRows);
          const potonganRows: TableRow[] = [
            ["IWP (8%)", h.potIWP],
            ["BPJS (1%)", h.potBPJS],
            ["Potongan (IWP + BPJS)", h.totalPotongan, "total"],
            [
              `Pajak PPH 21 TPG (${h.tarifPotonganKhususTPG * 100}%)`,
              h.potonganKhususTPG,
            ],
            [
              `Pajak PPH 21 uang makan (${h.tarifPajakUangMakan * 100}%)`,
              h.taxUangMakan,
            ],
            ["Total semua potongan", h.totalSemuaPotongan, "total"],
          ];
          renderRows("potongan", potonganRows);
          const ringkasanRows: TableRow[] = [
            [
              "Gaji setelah potongan",
              h.bruto + h.pembulatan - h.totalPotongan,
            ],
            [
              `Uang Makan - Pajak (${h.tarifPajakUangMakan * 100}%)`,
              h.uangMakan - h.taxUangMakan,
            ],
            ...((h.tpgLayak
              ? [
                  [
                    `TPG (Tunj. Profesi Guru) - Pajak (${h.tarifPotonganKhususTPG * 100}%)`,
                    h.nominalTPG - h.potonganKhususTPG,
                  ],
                  ["Selisih Tukin", h.selisihTukin],
                ]
              : [["Tunjangan kinerja", h.tunjKinerja]]) as TableRow[]),
          ];
          renderSummaryBars(
            ringkasanRows.map(([label, value]): TableRow => [label, value]),
          );
        } catch (e: unknown) {
          $("error").textContent = e instanceof Error ? e.message : String(e);
        }
      }

      function aturRuang() {
        const gol = $("golongan").value;
        const ruang = $("ruang") as HTMLSelectElement;
        const grupRuang = document.querySelector(".room-options") as HTMLElement;
        const opsiERuang = document.querySelector(
          '[data-toggle-select="ruang"][data-toggle-value="e"]',
        ) as HTMLElement;
        grupRuang.classList.toggle("has-five-options", gol === "IV");
        opsiERuang.hidden = gol !== "IV";
        if (gol === "III" && ruang.value === "e") {
          ruang.value = "a";
          syncToggleButtons(ruang);
        }
      }
      function isiHariKerja() {
        const hari = $("hari");
        hari.addEventListener("input", () => {
          $("hariValue").textContent = `${hari.value} hari`;
        });
        hari.addEventListener("change", () => {
          $("hariValue").textContent = `${hari.value} hari`;
        });
      }
      function syncToggleButtons(select: { id: string; value: string }): void {
        document
          .querySelectorAll(`[data-toggle-select="${select.id}"]`)
          .forEach((button) => {
            const toggleButton = button as HTMLElement;
            button.setAttribute(
              "aria-pressed",
              String(toggleButton.dataset.toggleValue === select.value),
            );
          });
      }

      function setupAnnualTabs() {
        const tabs = Array.from(
          document.querySelectorAll(".annual-tab[role='tab']"),
        ) as HTMLElement[];

        function activateTab(activeTab: HTMLElement): void {
          tabs.forEach((tab) => {
            const isActive = tab === activeTab;
            tab.setAttribute("aria-selected", String(isActive));
            tab.tabIndex = isActive ? 0 : -1;
            const panelId = tab.getAttribute("aria-controls");
            if (panelId) $(panelId).hidden = !isActive;
          });
        }

        tabs.forEach((tab, index) => {
          tab.addEventListener("click", () => activateTab(tab));
          tab.addEventListener("keydown", (event) => {
            const keyboardEvent = event as KeyboardEvent;
            let nextIndex;
            if (keyboardEvent.key === "ArrowRight") {
              nextIndex = (index + 1) % tabs.length;
            } else if (keyboardEvent.key === "ArrowLeft") {
              nextIndex = (index - 1 + tabs.length) % tabs.length;
            } else if (keyboardEvent.key === "Home") {
              nextIndex = 0;
            } else if (keyboardEvent.key === "End") {
              nextIndex = tabs.length - 1;
            } else {
              return;
            }
            keyboardEvent.preventDefault();
            const nextTab = tabs[nextIndex];
            activateTab(nextTab);
            nextTab.focus();
          });
        });
      }

      function setupSidebar() {
        const sidebar = $("inputSidebar");
        const openButton = $("openSidebar");
        const closeButton = $("closeSidebar");

        function setSidebarOpen(isOpen: boolean): void {
          document.body.classList.toggle("sidebar-open", isOpen);
          sidebar.inert = !isOpen;
          sidebar.setAttribute("aria-hidden", String(!isOpen));
          openButton.setAttribute("aria-expanded", String(isOpen));
          if (isOpen) {
            closeButton.focus({ preventScroll: true });
          } else {
            openButton.focus();
          }
        }

        openButton.addEventListener("click", () =>
          setSidebarOpen(!document.body.classList.contains("sidebar-open")),
        );
        closeButton.addEventListener("click", () => setSidebarOpen(false));
        document.addEventListener("click", (event) => {
          if (
            document.body.classList.contains("sidebar-open") &&
            event.target instanceof Node &&
            !sidebar.contains(event.target) &&
            !openButton.contains(event.target)
          ) {
            setSidebarOpen(false);
          }
        });
        document.addEventListener("keydown", (event) => {
          if (
            event.key === "Escape" &&
            document.body.classList.contains("sidebar-open")
          ) {
            setSidebarOpen(false);
          }
        });
      }

      function updateMKGStepButtons() {
        const mkg = $("mkg");
        $("mkgDecrease").disabled = Number(mkg.value) <= Number(mkg.min);
        $("mkgIncrease").disabled = Number(mkg.value) >= Number(mkg.max);
      }

      function isiMKG() {
        const mkg = $("mkg");

        function updateMKGValue() {
          $("mkgValue").textContent = `${mkg.value} tahun`;
          updateMKGStepButtons();
        }

        function stepMKG(direction: number): void {
          const current = Number(mkg.value);
          const next = Math.max(
            Number(mkg.min),
            Math.min(
              Number(mkg.max),
              current + direction * Number(mkg.step),
            ),
          );
          if (next === current) return;
          mkg.value = String(next);
          mkg.dispatchEvent(new Event("input", { bubbles: true }));
        }

        mkg.addEventListener("input", updateMKGValue);
        mkg.addEventListener("change", updateMKGValue);
        $("mkgDecrease").addEventListener("click", () => stepMKG(-1));
        $("mkgIncrease").addEventListener("click", () => stepMKG(1));
        updateMKGValue();
      }

      function isValidPreset(preset: unknown): preset is Preset {
        if (!preset || typeof preset !== "object") return false;

        const candidate = preset as {
          name?: unknown;
          values?: unknown;
        };
        if (
          typeof candidate.name !== "string" ||
          !candidate.name.trim() ||
          candidate.name.length > 60 ||
          !candidate.values ||
          typeof candidate.values !== "object"
        ) {
          return false;
        }

        const values = candidate.values as any;
        return (
          ["PNS", "CPNS"].includes(values.status) &&
          ["III", "IV"].includes(values.golongan) &&
          TABEL_GRADE_GURU[values.golongan as Golongan]?.[
            values.ruang as Ruang
          ] !== undefined &&
          Number.isInteger(values.mkg) &&
          values.mkg >= 0 &&
          values.mkg <= 32 &&
          values.mkg % 2 === 0 &&
          ["ya", "tidak"].includes(values.menikah) &&
          Number.isInteger(values.anak) &&
          values.anak >= 0 &&
          values.anak <= 2 &&
          ["ya", "tidak"].includes(values.serdik) &&
          ["ya", "tidak"].includes(values.layakTPG) &&
          Number.isInteger(values.hari) &&
          values.hari >= 0 &&
          values.hari <= 25
        );
      }

      function setupPresetManager() {
        const presetSelect = $("presetSelect");
        const presetName = $("presetName");
        const saveButton = $("savePreset");
        const deleteButton = $("deletePreset");
        const message = $("presetMessage");
        const storageKey = "lintasgaji.presets.v1";
        let presets: Preset[] = [];

        function showMessage(text: string, isError = false): void {
          message.textContent = text;
          message.classList.toggle("has-error", isError);
        }

        function disableManager() {
          presetSelect.disabled = true;
          presetName.disabled = true;
          saveButton.disabled = true;
          deleteButton.disabled = true;
        }

        function errorText(error: unknown): string {
          return error instanceof Error ? error.message : String(error);
        }

        function persistPresets(nextPresets: Preset[]): boolean {
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(nextPresets));
            return true;
          } catch (error) {
            showMessage(`Preset gagal disimpan: ${errorText(error)}`, true);
            return false;
          }
        }

        function renderPresetOptions(selectedValue = "") {
          presetSelect.textContent = "";
          const placeholder = document.createElement("option");
          placeholder.value = "";
          placeholder.textContent = "Cari🔎";
          presetSelect.appendChild(placeholder);

          presets.forEach((preset, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = preset.name;
            presetSelect.appendChild(option);
          });

          presetSelect.value = selectedValue;
          deleteButton.disabled = selectedValue === "";
        }

        let storedPresets;
        try {
          storedPresets = window.localStorage.getItem(storageKey);
        } catch (error) {
          showMessage(`Preset tidak dapat dibaca: ${errorText(error)}`, true);
          disableManager();
          return;
        }

        if (storedPresets !== null) {
          let parsedPresets;
          try {
            parsedPresets = JSON.parse(storedPresets);
          } catch (error) {
            showMessage(
              `Data preset tersimpan tidak dapat dibaca: ${errorText(error)}`,
              true,
            );
            disableManager();
            return;
          }
          if (
            !Array.isArray(parsedPresets) ||
            !parsedPresets.every(isValidPreset)
          ) {
            showMessage("Format data preset tersimpan tidak valid.", true);
            disableManager();
            return;
          }
          presets = parsedPresets;
        }

        renderPresetOptions();
        showMessage(
          presets.length
            ? `${presets.length} preset tersedia.`
            : "Belum ada preset tersimpan.",
        );

        presetSelect.addEventListener("change", () => {
          const selectedValue = presetSelect.value;
          deleteButton.disabled = selectedValue === "";
          if (selectedValue === "") {
            showMessage("");
            return;
          }

          const selectedIndex = Number(selectedValue);
          const preset = presets[selectedIndex];
          if (!Number.isInteger(selectedIndex) || !preset) {
            showMessage("Preset yang dipilih tidak ditemukan.", true);
            return;
          }

          const values = preset.values;
          $("status").value = values.status;
          $("golongan").value = values.golongan;
          $("ruang").value = values.ruang;
          $("mkg").value = String(values.mkg);
          $("menikah").value = values.menikah;
          $("anak").value = String(values.anak);
          $("serdik").value = values.serdik;
          $("layakTPG").value = values.layakTPG;
          $("hari").value = String(values.hari);
          $("mkgValue").textContent = `${values.mkg} tahun`;
          updateMKGStepButtons();
          $("hariValue").textContent = `${values.hari} hari`;
          aturRuang();
          document.querySelectorAll(".toggle-source").forEach((select) =>
            syncToggleButtons(select as HTMLSelectElement),
          );
          jalankan();

          if ($("error").textContent) {
            showMessage(
              `Preset tidak dapat diterapkan: ${$("error").textContent}`,
              true,
            );
            return;
          }
          showMessage(`Preset "${preset.name}" dimuat.`);
        });

        saveButton.addEventListener("click", () => {
          const name = presetName.value.trim();
          if (!name) {
            showMessage("Masukkan nama preset terlebih dahulu.", true);
            presetName.focus();
            return;
          }
          if (
            presets.some(
              (preset) => preset.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
            )
          ) {
            showMessage("Nama preset sudah digunakan. Pilih nama lain.", true);
            presetName.focus();
            return;
          }

          const preset = {
            name,
            values: {
              status: $("status").value,
              golongan: $("golongan").value,
              ruang: $("ruang").value,
              mkg: Number($("mkg").value),
              menikah: $("menikah").value,
              anak: Number($("anak").value),
              serdik: $("serdik").value,
              layakTPG: $("layakTPG").value,
              hari: Number($("hari").value),
            },
          };
          if (!isValidPreset(preset)) {
            showMessage("Data input saat ini tidak valid untuk disimpan.", true);
            return;
          }

          const nextPresets = [...presets, preset];
          if (!persistPresets(nextPresets)) return;
          presets = nextPresets;
          renderPresetOptions(String(presets.length - 1));
          presetName.value = "";
          showMessage(`Preset "${name}" berhasil disimpan.`);
        });

        deleteButton.addEventListener("click", () => {
          const selectedIndex = Number(presetSelect.value);
          if (
            !presetSelect.value ||
            !Number.isInteger(selectedIndex) ||
            !presets[selectedIndex]
          ) {
            showMessage("Pilih preset yang akan dihapus.", true);
            return;
          }

          const removedPreset = presets[selectedIndex];
          const nextPresets = presets.filter(
            (_, index) => index !== selectedIndex,
          );
          if (!persistPresets(nextPresets)) return;
          presets = nextPresets;
          renderPresetOptions();
          showMessage(`Preset "${removedPreset.name}" berhasil dihapus.`);
        });
      }

      document.querySelectorAll(".toggle-source").forEach((select) => {
        select.addEventListener("change", () =>
          syncToggleButtons(select as HTMLSelectElement),
        );
      });
      document.querySelectorAll(".toggle-option").forEach((button) => {
        const toggleButton = button as HTMLButtonElement;
        toggleButton.addEventListener("click", () => {
          const selectId = toggleButton.dataset.toggleSelect;
          if (!selectId) return;
          const select = $(selectId);
          if (select.value === toggleButton.dataset.toggleValue) return;
          select.value = toggleButton.dataset.toggleValue;
          select.dispatchEvent(new Event("change", { bubbles: true }));
        });
      });

      setupAnnualTabs();

      // Reaktif terhadap setiap perubahan data
      $("golongan").addEventListener("change", () => {
        aturRuang();
        jalankan();
      });

      document.querySelectorAll("input, select").forEach((el) => {
        if (!["golongan", "presetName", "presetSelect"].includes(el.id)) {
          el.addEventListener("input", jalankan);
          el.addEventListener("change", jalankan);
        }
      });

      isiMKG();
      isiHariKerja();
      aturRuang();
      document.querySelectorAll(".toggle-source").forEach((select) =>
        syncToggleButtons(select as HTMLSelectElement),
      );
      setupSidebar();
      setupPresetManager();
      jalankan();