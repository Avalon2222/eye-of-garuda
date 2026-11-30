import KonsolKlien from "@/components/KonsolKlien";

export default function Halaman() {
  return (
    <>
      {/* judul + ringkasan ikut di HTML server, jadi mesin pencari dan pembaca layar tetap dapat isinya */}
      <h1 className="sr-only">Eye of Garuda: Indonesia defense globe console</h1>
      <p className="sr-only">
        An interactive globe built from public data: TNI bases, foreign bases in the region, outer islands,
        archipelagic sea lanes, undersea cables, live military aircraft, satellites, AIS vessels, the EEZ, and War Room
        simulations. Available in English and Bahasa Indonesia.
      </p>
      <KonsolKlien />
    </>
  );
}
