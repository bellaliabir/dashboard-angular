import { Component, OnInit } from '@angular/core';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import jsPDF from 'jspdf';
const html2canvas = require('html2canvas');




interface Entreprise {
  id: number;
  nom: string;
  responsable: string;
  matriculeFiscale: string;
  email: string;
  telephone: string;
  ville: string;
  secteur: string;
  chambreRegionale: string;
  statut: string;
  paye: boolean;
  fraisPaiement: number;
  date: string;
  annees: number;
  code: string;
  adresse: string;
  telephoneMasque?: boolean;
}

@Component({
  selector: 'app-entreprises',
  templateUrl: './entreprises.component.html',
  styleUrls: ['./entreprises.component.css']
})
export class EntreprisesComponent implements OnInit {
  entreprises: Entreprise[] = [];
  recherche: string = '';
  filtreResponsable: string = '';
  filtreSecteur: string = '';
  filtreChambre: string = '';
  pageActuelle: number = 1;
  taillePage: number = 5;
  modifierId: number | null = null;
  ficheVisible: boolean = false;
  formulaireVisible: boolean = false;
  entrepriseSelectionnee: Entreprise | null = null;

  // Map secteur -> chambres régionales
  chambresParSecteur: { [secteur: string]: string[] } = {
    'Industrie': ['Métallique', 'Chimique', 'Électrique'],
    'Service': ['Tourisme', 'Santé', 'Éducation'],
    'Petit Métier': ['Boucherie', 'Coiffure'],
    'commerce': ['Textile', 'Alimentation'],
    'artisanat': ['Céramique', 'Tapis'],
    'unions locals': ['Fouchena', 'Megrine', 'mhamdia', 'mornag', 'rades', 'hamemlif', 'hamemchatt', 'mourouj', 'ezzahra', 'boumhel']
  };

  nouvelleEntreprise: Entreprise = this.initEntreprise();
  villesDisponibles: string[] = ['Fouchena', 'Megrine', 'mhamdia', 'mornag', 'rades', 'hamemlif', 'hamemchatt', 'mourouj', 'ezzahra', 'boumhel'];
  totauxParSecteurEtChambre: { secteur: string, chambre: string, total: number }[] = [];
  rechercheFrais: string = '';
  tableauFrais: { secteur: string, chambre: string, annee: number, total: number }[] = [];
  anneesDisponibles: number[] = [];
  anneesFiltrees: number[] = [];
  pageFraisActuelle: number = 1;
  taillePageFrais: number = 5;
  private readonly EXCEL_TYPE =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';




  ngOnInit(): void {
    const data = localStorage.getItem('entreprises');
    if (data) {
      this.entreprises = JSON.parse(data);
    }
    const chambresData = localStorage.getItem('chambresParSecteur');
    if (chambresData) {
      this.chambresParSecteur = JSON.parse(chambresData);
    }

    this.mettreAJourGraphiques();
  }

  get chambresDisponibles(): string[] {
    const secteur = this.nouvelleEntreprise.secteur;
    return this.chambresParSecteur[secteur] || [];
  }

  get entreprisesFiltrees(): Entreprise[] {
    return this.entreprises.filter(e =>
      e.nom.toLowerCase().includes(this.recherche.toLowerCase()) &&
      (!this.filtreResponsable || e.responsable.toLowerCase().includes(this.filtreResponsable.toLowerCase())) &&
      (!this.filtreSecteur || e.secteur.toLowerCase().includes(this.filtreSecteur.toLowerCase())) &&
      (!this.filtreChambre || e.chambreRegionale.toLowerCase().includes(this.filtreChambre.toLowerCase()))
    );
  }
  get entreprisesPage(): Entreprise[] {
    const start = (this.pageActuelle - 1) * this.taillePage;
    const end = start + this.taillePage;
    return this.entreprisesFiltrees.slice(start, end);
  }

  get nombreDePages(): number {
    return Math.max(1, Math.ceil(this.entreprisesFiltrees.length / this.taillePage));
  }
  get tableauFraisFiltre() {
    return this.tableauFrais.filter(item =>
      (this.anneesFiltrees.length === 0 || this.anneesFiltrees.includes(item.annee)) &&
      (item.secteur.toLowerCase().includes(this.rechercheFrais.toLowerCase()) ||
        item.chambre.toLowerCase().includes(this.rechercheFrais.toLowerCase()))
    );
  }
  get tableauFraisPagine(): { secteur: string, chambre: string, annee: number, total: number }[] {
    const start = (this.pageFraisActuelle - 1) * this.taillePageFrais;
    return this.tableauFraisFiltre.slice(start, start + this.taillePageFrais);
  }

  get nombreDePagesFrais(): number {
    return Math.ceil(this.tableauFraisFiltre.length / this.taillePageFrais);
  }
  initEntreprise(): Entreprise {
    return {
      id: 0,
      nom: '',
      responsable: '',
      matriculeFiscale: '',
      email: '',
      telephone: '',
      ville: '',
      secteur: '',
      chambreRegionale: '',
      statut: '',
      paye: false,
      fraisPaiement: 0,
      date: '',
      annees: new Date().getFullYear(),
      code: '',
      adresse: '',
      telephoneMasque: true
    };
  }

  ajouterEntreprise() {
    if (!this.nouvelleEntreprise.nom.trim()) return;
    const secteur = this.nouvelleEntreprise.secteur;
    const chambre = this.nouvelleEntreprise.chambreRegionale.trim();

    if (secteur && chambre) {
      if (!this.chambresParSecteur[secteur]) {
        this.chambresParSecteur[secteur] = [];
      }
      if (!this.chambresParSecteur[secteur].includes(chambre)) {
        this.chambresParSecteur[secteur].push(chambre);
      }
    }

    const newId = this.entreprises.length ? Math.max(...this.entreprises.map(e => e.id)) + 1 : 1;
    const entreprise = { ...this.nouvelleEntreprise, id: newId };
    this.entreprises.push(entreprise);
    this.sauvegarderDansLocalStorage();
    this.nouvelleEntreprise = this.initEntreprise();
    this.pageActuelle = 1;
    this.mettreAJourGraphiques();
  }
  ouvrirFormulaire() {
    this.formulaireVisible = true;
  }

  fermerFormulaire() {
    this.formulaireVisible = false;
    this.nouvelleEntreprise = this.initEntreprise();
    this.modifierId = null;
  }
  supprimerEntreprise(id: number) {
    this.entreprises = this.entreprises.filter(e => e.id !== id);
    this.sauvegarderDansLocalStorage();
    this.pageActuelle = 1;
    this.mettreAJourGraphiques();
  }

  editerEntreprise(entreprise: Entreprise) {
    this.modifierId = entreprise.id;
    this.nouvelleEntreprise = { ...entreprise };
    this.pageActuelle = 1;
    this.formulaireVisible = true;
  }

  validerModification() {
    if (this.modifierId === null) return;

    const secteur = this.nouvelleEntreprise.secteur;
    const chambre = this.nouvelleEntreprise.chambreRegionale.trim();

    if (secteur && chambre) {
      if (!this.chambresParSecteur[secteur]) {
        this.chambresParSecteur[secteur] = [];
      }
      if (!this.chambresParSecteur[secteur].includes(chambre)) {
        this.chambresParSecteur[secteur].push(chambre);
      }
    }

    const index = this.entreprises.findIndex(e => e.id === this.modifierId);
    if (index !== -1) {
      this.entreprises[index] = { ...this.nouvelleEntreprise };
      this.sauvegarderDansLocalStorage();
    }

    this.nouvelleEntreprise = this.initEntreprise();
    this.modifierId = null;
    this.pageActuelle = 1;
    this.mettreAJourGraphiques();
  }
  sauvegarderDansLocalStorage() {
    localStorage.setItem('entreprises', JSON.stringify(this.entreprises));
    localStorage.setItem('chambresParSecteur', JSON.stringify(this.chambresParSecteur));
  }
  emailValide(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }
  exporterExcel(): void {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.entreprises);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Entreprises');

    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data: Blob = new Blob([excelBuffer], { type: this.EXCEL_TYPE });
    FileSaver.saveAs(data, 'entreprises_export.xlsx');
  }
  afficherFiche(entreprise: Entreprise) {
    this.entrepriseSelectionnee = entreprise;
    this.ficheVisible = true;
  }
  fermerFiche() {
    this.ficheVisible = false;
    this.entrepriseSelectionnee = null;
  }
  exporterPDF() {
    const element = document.getElementById('fiche-entreprise');
    if (!element) return;

    html2canvas(element).then((canvas: HTMLCanvasElement) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('fiche_entreprise.pdf');
    }).catch(err => {
      console.error('Erreur PDF:', err);
    });
  }
  mettreAJourGraphiques(): void {
    const map = new Map<string, number>();
    const anneesSet = new Set<number>();

    for (const e of this.entreprises) {
      const cle = `${e.secteur}||${e.chambreRegionale}||${e.annees}`;
      map.set(cle, (map.get(cle) || 0) + Number(e.fraisPaiement));
      anneesSet.add(e.annees);
    }

    this.anneesDisponibles = Array.from(anneesSet).sort();

    this.tableauFrais = Array.from(map.entries()).map(([cle, total]) => {
      const [secteur, chambre, annee] = cle.split('||');
      return { secteur, chambre, annee: Number(annee), total };
    });
  }

  exporterFraisExcel(): void {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.tableauFraisFiltre);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Frais par Chambre');
    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data: Blob = new Blob([excelBuffer], { type: this.EXCEL_TYPE });
    FileSaver.saveAs(data, 'frais_par_chambre.xlsx');
  }


}


