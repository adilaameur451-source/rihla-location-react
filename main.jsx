import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Route,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  Users,
  Fuel,
  Settings2,
  X,
  Bookmark,
  Search,
} from "lucide-react";
import "./style.css";

const cars = [
  [7, "Fiat 500", "Citadine", 260, 4, "Manuelle"],
  [6, "Ford Expedition", "SUV", 820, 7],
  [1, "BMW Série 3", "Berline", 680, 5],
  [8, "BMW Série 4", "Coupé", 850, 4],
  [4, "Ford Mustang", "Coupé", 1200, 4],
  [2, "Mercedes-AMG GT", "Coupé", 1800, 2],
].map(([id, name, type, price, seats, gear = "Automatique"]) => ({
  id,
  name,
  type,
  price,
  seats,
  gear,
}));
function datePlus(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("sv-SE");
}
const money = (n) => n.toLocaleString("fr-FR") + " DH";
function Card({ car, onSelect }) {
  return (
    <article>
      <img src={"./" + car.id + ".jpg"} alt={car.name} />
      <div className="body">
        <small>{car.type}</small>
        <h3>{car.name}</h3>
        <div className="spec">
          <Users />
          {car.seats} places <Settings2 />
          {car.gear} <Fuel />
          Essence
        </div>
        <div className="bottom">
          <div>
            <strong>{money(car.price)}</strong> / jour
          </div>
          <button onClick={onSelect}>
            Réserver <ArrowUpRight />
          </button>
        </div>
      </div>
    </article>
  );
}
function App() {
  const [city, setCity] = useState("Marrakech"),
    [start, setStart] = useState(datePlus(1)),
    [end, setEnd] = useState(datePlus(4));
  const [type, setType] = useState("Tous"),
    [sort, setSort] = useState("default");
  const [selected, select] = useState(null),
    [message, say] = useState("");
  const [orders, setOrders] = useState(() =>
    JSON.parse(localStorage.getItem("rihla") || "[]"),
  );
  const dialog = useRef(),
    form = useRef();
  const days = (Date.parse(end) - Date.parse(start)) / 86400000;
  const list = cars.filter((c) => type === "Tous" || type === c.type);
  if (sort !== "default")
    list.sort((a, b) => (a.price - b.price) * (sort === "asc" ? 1 : -1));
  function open(car) {
    if (car && !form.current.reportValidity()) return;
    select(car);
    say("");
    dialog.current.showModal();
  }
  function save(next, msg) {
    localStorage.setItem("rihla", JSON.stringify(next));
    setOrders(next);
    select(null);
    say(msg);
  }
  function book() {
    if (
      orders.some(
        (o) => o.name === selected.name && start < o.end && end > o.start,
      )
    ) {
      say(
        "Déjà réservée pour cette période sur cet appareil. Modifiez les dates.",
      );
      return;
    }
    save(
      [
        {
          id: Date.now(),
          name: selected.name,
          city,
          start,
          end,
          total: days * selected.price,
        },
        ...orders,
      ],
      "Réservation simulée enregistrée.",
    );
  }
  return (
    <main id="accueil">
      <header>
        <a className="brand" href="#accueil" aria-label="Rihla – Accueil">
          <Route />
          rihla
        </a>
        <a href="#flotte">Nos voitures</a>
        <a href="#guide">Comment ça marche ?</a>
        <button onClick={() => open(null)}>
          <Bookmark />
          Mes réservations ({orders.length})
        </button>
      </header>
      <section className="hero">
        <small>LOCATION DE VOITURES AU MAROC</small>
        <h1>
          Le Maroc,
          <br />à votre rythme<span>.</span>
        </h1>
        <p>De la médina aux pistes de l’Atlas, choisissez votre voiture.</p>
      </section>
      <form
        ref={form}
        onSubmit={(e) => {
          e.preventDefault();
          document.querySelector("#flotte").scrollIntoView();
        }}
      >
        <label>
          <MapPin />
          Ville de départ
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            {[
              "Marrakech",
              "Casablanca",
              "Rabat",
              "Tanger",
              "Agadir",
              "Fès",
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          <CalendarDays />
          Départ
          <input
            type="date"
            required
            min={datePlus(0)}
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label>
          <CalendarDays />
          Retour
          <input
            type="date"
            required
            min={start || datePlus(0)}
            ref={(el) =>
              el?.setCustomValidity(
                days <= 0 ? "Le retour doit suivre le départ." : "",
              )
            }
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
        <button>
          <Search />
          Rechercher
        </button>
      </form>
      <section id="flotte">
        <div className="line">
          <h2>Notre flotte</h2>
          <select aria-label="Trier" onChange={(e) => setSort(e.target.value)}>
            <option value="default">Sélection Rihla</option>
            <option value="asc">Prix croissant</option>
            <option value="desc">Prix décroissant</option>
          </select>
        </div>
        <div className="tabs">
          {["Tous", "Citadine", "SUV", "Berline", "Coupé"].map((t) => (
            <button
              key={t}
              aria-pressed={type === t}
              onClick={() => setType(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="grid">
          {list.map((c) => (
            <Card key={c.id} car={c} onSelect={() => open(c)} />
          ))}
        </div>
      </section>
      <section id="guide">
        <h2>Comment ça marche ?</h2>
        <div className="grid">
          <p>01　Choisissez la ville de départ et de retour, puis vos dates.</p>
          <p>
            02　Comparez les modèles et vérifiez le total avant de confirmer.
          </p>
          <p>
            03　Retrouvez ou annulez votre simulation dans Mes réservations.
          </p>
        </div>
      </section>
      <footer>
        Rihla　·　Projet pédagogique React　·　Tarifs fictifs et photos
        illustratives. Aucun paiement ni location réelle.
      </footer>
      <dialog ref={dialog}>
        <button
          aria-label="Fermer"
          className="close"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        <h2>{selected?.name || "Mes réservations"}</h2>
        {message && <p role="status">{message}</p>}
        {selected ? (
          <>
            <p>
              {city} • Du {start} au {end}
            </p>
            <h3>
              {days} j × {money(selected.price)} ={" "}
              {money(days * selected.price)}
            </h3>
            <p>Simulation locale sans paiement.</p>
            <button onClick={book}>Confirmer la simulation</button>
          </>
        ) : orders.length ? (
          orders.map((o) => (
            <div className="order" key={o.id}>
              <strong>
                {o.name} • {money(o.total)}
              </strong>
              <p>
                {o.city} • {o.start} → {o.end}
              </p>
              <button
                onClick={() =>
                  save(
                    orders.filter((r) => r.id !== o.id),
                    "Simulation annulée.",
                  )
                }
              >
                Annuler
              </button>
            </div>
          ))
        ) : (
          <p>Aucune réservation sur cet appareil.</p>
        )}
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
