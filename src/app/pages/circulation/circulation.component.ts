import { Component, OnInit } from '@angular/core';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

interface Carnet {
  id: number;
  nom: string;
  prenom: string;
  statut: string;
  secteur: string;
  chambre: string;
  annee: number;
  date: string;
  categorie: string;
  nombre: number;
}

@Component({
  selector: 'app-circulation',
  templateUrl: './circulation.component.html',
  styleUrls: ['./circulation.component.scss']
})
export class CirculationComponent implements OnInit {
  carnets: Carnet[] = [];
  nouveauCarnet: Carnet = this.initCarnet();
  modifierId: number | null = null;
  formulaireVisible = false;
  pageCourante = 1;
  cartesParPage = 5;
  anneeRecherche: number | null = null;

  chambresParSecteur: { [secteur: string]: string[] } = {
    'Industrie': ['Métallique', 'Chimique', 'Électrique'],
    'Service': ['Tourisme', 'Santé', 'Éducation'],
    'Petit Métier': ['Boucherie', 'Coiffure'],
    'Commerce': ['Textile', 'Alimentation'],
    'Artisanat': ['Céramique', 'Tapis'],
    'unions locals': ['Fouchena', 'Megrine', 'mhamdia', 'mornag', 'rades', 'hamemlif', 'hamemchatt', 'mourouj', 'ezzahra', 'boumhel']
  };



  ngOnInit(): void {
    const data = localStorage.getItem('carnets');
    if (data) {
      this.carnets = JSON.parse(data);
    }
    const chambresData = localStorage.getItem('chambresParSecteur');
    if (chambresData) {
      this.chambresParSecteur = JSON.parse(chambresData);
    }
  }
  get chambresDisponibles(): string[] {
    const secteur = this.nouveauCarnet.secteur;
    return this.chambresParSecteur[secteur] || [];
  }

  initCarnet(): Carnet {
    return {
      id: 0,
      nom: '',
      prenom: '',
      statut: '',
      secteur: '',
      chambre: '',
      annee: new Date().getFullYear(),
      date: '',
      categorie: '',
      nombre: 1
    };
  }

  ouvrirFormulaire() {

    this.formulaireVisible = true;
  }

  fermerFormulaire() {
    this.formulaireVisible = false;
    this.nouveauCarnet = this.initCarnet();
    this.modifierId = null;
  }

  ajouterCarnet() {
    if (!this.nouveauCarnet.nom.trim()) return;
    const secteur = this.nouveauCarnet.secteur;
    const chambre = this.nouveauCarnet.chambre.trim();
    if (secteur && chambre) {
      if (!this.chambresParSecteur[secteur]) {
        this.chambresParSecteur[secteur] = [];
      }
      if (!this.chambresParSecteur[secteur].includes(chambre)) {
        this.chambresParSecteur[secteur].push(chambre);
      }
    }

    const newId = this.carnets.length ? Math.max(...this.carnets.map(e => e.id)) + 1 : 1;
    const entreprise = { ...this.nouveauCarnet, id: newId };
    this.carnets.push(entreprise);
    this.sauvegarder();
    this.nouveauCarnet = this.initCarnet();
    this.pageCourante = 1;
  }

  editerCarnet(carnet: Carnet) {
     this.modifierId = carnet.id;
    this.nouveauCarnet = { ...carnet };
    this.pageCourante = 1;
    this.formulaireVisible = true;
  }

  validerModification() {
    const index = this.carnets.findIndex(c => c.id === this.modifierId);
    if (index !== -1) {
      const secteur = this.nouveauCarnet.secteur;
      const chambre = this.nouveauCarnet.chambre.trim();

      if (secteur && chambre) {
        if (!this.chambresParSecteur[secteur]) {
          this.chambresParSecteur[secteur] = [];
        }
        if (!this.chambresParSecteur[secteur].includes(chambre)) {
          this.chambresParSecteur[secteur].push(chambre);
        }
      }

      this.carnets[index] = { ...this.nouveauCarnet };
      this.sauvegarder();
    }
    this.formulaireVisible = false;
    this.modifierId = null;
  }

  supprimerCarnet(id: number) {
  this.carnets = this.carnets.filter(e => e.id !== id);
    this.sauvegarder();
    this.pageCourante = 1;
  }

  sauvegarder() {
    localStorage.setItem('carnets', JSON.stringify(this.carnets));
    localStorage.setItem('circulation_chambresParSecteur', JSON.stringify(this.chambresParSecteur));
  }

  get carnetsFiltres(): Carnet[] {
    if (!this.anneeRecherche) return this.carnets;
    return this.carnets.filter(c => c.annee === this.anneeRecherche);
  }

  get carnetsPagines(): Carnet[] {
    const start = (this.pageCourante - 1) * this.cartesParPage;
    return this.carnetsFiltres.slice(start, start + this.cartesParPage);
  }

  get nombreTotalPages(): number {
    return Math.ceil(this.carnetsFiltres.length / this.cartesParPage);
  }

  changerPage(p: number) {
    this.pageCourante = p;
    this.scrollToTop();
  }

  pagePrecedente() {
    if (this.pageCourante > 1) {
      this.pageCourante--;
      this.scrollToTop();
    }
  }

  pageSuivante() {
    if (this.pageCourante < this.nombreTotalPages) {
      this.pageCourante++;
      this.scrollToTop();
    }
  }

  scrollToTop() {
    window.scroll({ top: 0, behavior: 'smooth' });
  }

  exporterExcel() {
    const dataToExport = this.carnetsFiltres.map(c => ({
      Nom: c.nom,
      Prénom: c.prenom,
      Statut: c.statut,
      Secteur: c.secteur,
      Chambre: c.chambre,
      Année: c.annee,
      Date: c.date,
      Catégorie: c.categorie,
      'Nombre de carnets': c.nombre
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook: XLSX.WorkBook = { Sheets: { 'Carnets': worksheet }, SheetNames: ['Carnets'] };

    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

    FileSaver.saveAs(data, 'carnets_circulation.xlsx');
  }
}
