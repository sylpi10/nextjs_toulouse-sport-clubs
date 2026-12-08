// const http = require("http");
// const next = require("next");

// const port = process.env.PORT || 3000;
// const app = next({ dev: false });
// const handle = app.getRequestHandler();

// app.prepare().then(() => {
//   http.createServer((req, res) => handle(req, res)).listen(port);
// });

// Point d'entree attendu par Phusion Passenger (Setup Node.js App sur cPanel/o2switch) :
// Passenger a besoin d'un fichier JS qui demarre un serveur HTTP sur process.env.PORT,
// il n'execute pas les scripts npm ("npm start" / "next start").
const { createServer } = require("http");
const next = require("next");

const port = parseInt(process.env.PORT, 10) || 3000;
// NB: HOSTNAME est le nom de la machine (variable shell auto-exportee sur
// beaucoup de linux), pas une adresse d'ecoute bindable : ne pas s'en servir
// ici, sous peine de crash au demarrage ("getaddrinfo ENOTFOUND <hostname>")
// si Passenger la transmet au process. Passenger route par domaine en amont,
// l'appli doit juste ecouter sur toutes les interfaces.
const hostname = "0.0.0.0";

// Ce fichier n'est utilise que par Passenger en prod (le dev local passe par
// "next dev"). On force dev:false plutot que de deduire ca de NODE_ENV : si
// le mode "Production" n'est pas explicitement selectionne dans "Setup
// Node.js App" sur cPanel, NODE_ENV peut rester vide, et next() partirait en
// mode dev, qui recompile a la volee et a besoin des devDependencies (sass,
// typescript...) qu'on supprime avec `npm prune --omit=dev` au deploiement.
const app = next({ dev: false, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    createServer((req, res) => {
        handle(req, res);
    }).listen(port, hostname, () => {
        console.log(`> Ready on http://${hostname}:${port}`);
    });
});
