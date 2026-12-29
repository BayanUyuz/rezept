import { useEffect, useState } from "react";
import "./App.css";

export default function App() {
  const [rezepte, setRezepte] = useState([]);
  const [auswahl, setAuswahl] = useState(null);
  const [nurSchnelle, setNurSchnelle] = useState(false);
  const [fehler, setFehler] = useState("");
  const [laedt, setLaedt] = useState(true);

  useEffect(() => {
    setLaedt(true);
    setFehler("");
    const url = nurSchnelle ? "/api/rezepte?maxMinuten=20" : "/api/rezepte";

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((daten) => {
        setRezepte(daten);
      })
      .catch(() => {
        setFehler("Rezepte konnten nicht geladen werden. Läuft das Backend?");
      })
      .finally(() => {
        setLaedt(false);
      });
  }, [nurSchnelle]);

  async function zeigeDetails(id) {
    try {
      const res = await fetch(`/api/rezepte/${id}`);
      if (!res.ok) return;
      const detail = await res.json();
      setAuswahl(detail);
    } catch {
      setFehler("Details konnten nicht geladen werden.");
    }
  }

  return (
    <div className="page">
      <header className="top">
        <div>
          <h1>Rezepte</h1>
          <p className="subtitle">Alle Rezepte direkt aus der Postgres-Datenbank</p>
        </div>

        <label className="filter">
          <input
            type="checkbox"
            checked={nurSchnelle}
            onChange={(e) => setNurSchnelle(e.target.checked)}
          />
          Nur schnelle (max. 20 Min.)
        </label>
      </header>

      {fehler && <p className="error">{fehler}</p>}

      {laedt ? (
        <p className="info">Lade Rezepte...</p>
      ) : (
        <div className="grid">
          {rezepte.map((r) => (
            <article
              key={r.id}
              className={`card ${auswahl?.id === r.id ? "active" : ""}`}
              onClick={() => zeigeDetails(r.id)}
            >
              <div className="card-head">
                <h2>{r.titel}</h2>
                {r.vegetarisch && <span className="tag">Vegetarisch</span>}
              </div>
              <p className="meta">
                {r.minuten} Min. · {r.portionen}{" "}
                {r.portionen === 1 ? "Portion" : "Portionen"}
              </p>
            </article>
          ))}
        </div>
      )}

      {auswahl && (
        <section className="detail">
          <div className="detail-head">
            <h2>{auswahl.titel}</h2>
            <button type="button" onClick={() => setAuswahl(null)}>
              Schließen
            </button>
          </div>
          <p className="meta">
            Zubereitungszeit: {auswahl.minuten} Min. · {auswahl.portionen}{" "}
            {auswahl.portionen === 1 ? "Portion" : "Portionen"}
          </p>

          <h3>Zutaten</h3>
          {auswahl.zutaten && auswahl.zutaten.length > 0 ? (
            <ul className="zutaten">
              {auswahl.zutaten.map((z, idx) => (
                <li key={z.id ?? idx}>
                  <span>{z.name}</span>
                  <span className="menge">{z.menge}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="info">Keine Zutaten hinterlegt.</p>
          )}
        </section>
      )}
    </div>
  );
}
