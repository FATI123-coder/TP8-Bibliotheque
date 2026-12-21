
// Adresse de notre API Laravel
const API_URL = "http://127.0.0.1:8000/api/livres";

// Récupération des éléments HTML
const livreForm = document.getElementById("livreForm");
const livresTable = document.getElementById("livresTable");
const message = document.getElementById("message");

const livreId = document.getElementById("livreId");
const titre = document.getElementById("titre");
const auteur = document.getElementById("auteur");
const prix = document.getElementById("prix");
const quantite = document.getElementById("quantite");

const btnSubmit = document.getElementById("btnSubmit");
const btnAnnuler = document.getElementById("btnAnnuler");
const formTitle = document.getElementById("formTitle");


// Afficher un message
function afficherMessage(texte, type) {

    message.innerHTML = `
        <div class="alert alert-${type}">
            ${texte}
        </div>
    `;
}


// Envoyer une requête à Laravel et lire la réponse JSON
async function requeteAPI(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {

        const erreurs = data.errors
            ? Object.values(data.errors).flat().join(" ")
            : data.message || "Une erreur est survenue.";

        throw new Error(erreurs);
    }

    return data;
}


// 1. AFFICHER TOUS LES LIVRES
async function chargerLivres() {

    try {

        const resultat = await requeteAPI(API_URL);

        // Accepter les deux formats :
        // {data: [...]} ou directement [...]

        const livres = Array.isArray(resultat)
            ? resultat
            : resultat.data;

        livresTable.innerHTML = "";

        if (!Array.isArray(livres) || livres.length === 0) {

            livresTable.innerHTML = `
                <tr>
                    <td colspan="6">Aucun livre disponible</td>
                </tr>
            `;

            return;
        }

        livres.forEach(livre => {

            const ligne = document.createElement("tr");

            ligne.innerHTML = `
                <td>${livre.id}</td>
                <td>${livre.titre}</td>
                <td>${livre.auteur}</td>
                <td>${livre.prix} DH</td>
                <td>${livre.quantite}</td>

                <td>
                    <button class="btn btn-warning btn-sm"
                        onclick="modifierLivre(${livre.id})">
                        Modifier
                    </button>

                    <button class="btn btn-danger btn-sm"
                        onclick="supprimerLivre(${livre.id})">
                        Supprimer
                    </button>
                </td>
            `;

            livresTable.appendChild(ligne);

        });

    } catch (erreur) {

        afficherMessage(erreur.message, "danger");

    }
}


// 2. AJOUTER UN LIVRE OU MODIFIER UN LIVRE
livreForm.addEventListener("submit", async function(e) {

    e.preventDefault();

    const id = livreId.value;

    const livre = {

        titre: titre.value.trim(),
        auteur: auteur.value.trim(),
        prix: Number(prix.value),
        quantite: Number(quantite.value)

    };

    // Vérification des champs
    if (
        !livre.titre ||
        !livre.auteur ||
        prix.value.trim() === "" ||
        quantite.value.trim() === "" ||
        !Number.isFinite(livre.prix) ||
        !Number.isInteger(livre.quantite) ||
        livre.prix < 0 ||
        livre.quantite < 0
    ) {

        afficherMessage("Veuillez remplir correctement tous les champs.", "danger");
        return;

    }

    try {

        let url = API_URL;
        let methode = "POST";

        // Si un ID existe, il s'agit d'une modification
        if (id) {

            url = `${API_URL}/${id}`;
            methode = "PUT";

        }

        await requeteAPI(url, {

            method: methode,
            body: JSON.stringify(livre)

        });

        if (id) {

            afficherMessage("Livre modifié avec succès !", "success");

        } else {

            afficherMessage("Livre ajouté avec succès !", "success");

        }

        // Vider le formulaire
        reinitialiserFormulaire();

        // Actualiser automatiquement le tableau
        await chargerLivres();

    } catch (erreur) {

        afficherMessage(erreur.message, "danger");

    }

});


// 3. REMPLIR LE FORMULAIRE POUR MODIFIER
async function modifierLivre(id) {

    try {

        const resultat = await requeteAPI(`${API_URL}/${id}`);

        const livre = resultat.data || resultat;

        livreId.value = livre.id;
        titre.value = livre.titre;
        auteur.value = livre.auteur;
        prix.value = livre.prix;
        quantite.value = livre.quantite;

        formTitle.textContent = "Modifier un livre";

        btnSubmit.textContent = "Enregistrer les modifications";

        btnAnnuler.hidden = false;

        // Remonter vers le formulaire
        livreForm.scrollIntoView({ behavior: "smooth" });

    } catch (erreur) {

        afficherMessage(erreur.message, "danger");

    }

}


// 4. SUPPRIMER UN LIVRE
async function supprimerLivre(id) {

    const confirmation = confirm(
        "Voulez-vous vraiment supprimer ce livre ?"
    );

    if (!confirmation) {

        return;

    }

    try {

        await requeteAPI(`${API_URL}/${id}`, {

            method: "DELETE"

        });

        afficherMessage("Livre supprimé avec succès !", "success");

        await chargerLivres();

    } catch (erreur) {

        afficherMessage(erreur.message, "danger");

    }

}


// 5. ANNULER UNE MODIFICATION
function reinitialiserFormulaire() {

    livreForm.reset();

    livreId.value = "";

    formTitle.textContent = "Ajouter un livre";

    btnSubmit.textContent = "Ajouter le livre";

    btnAnnuler.hidden = true;

}


// Bouton Annuler
btnAnnuler.addEventListener("click", function() {

    reinitialiserFormulaire();

});


// Charger les livres au démarrage
chargerLivres();
