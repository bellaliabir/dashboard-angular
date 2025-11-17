import { Component, OnInit } from '@angular/core';
import jsPDF from 'jspdf';
import * as html2canvas from 'html2canvas';

interface Membre {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  statut: string;
  paiementsParAnnee: { [annee: number]: boolean };
  anneeTemp?: number;
}

@Component({
  selector: 'app-membres-bureaux',
  templateUrl: './membres-bureaux.component.html',
  styleUrls: ['./membres-bureaux.component.scss']
})
export class MembresBureauxComponent implements OnInit {

  membres: Membre[] = [];
  formulaireVisible: boolean = false;
  ficheVisible: boolean = false;
  nouveauMembre!: Membre; // ✅ NE PAS initialiser ici !
  modifierId: number | null = null;
  anneeSaisie: number | null = null;
  anneesDisponibles: number[] = [];
  membreSelectionne: any = null;
  termeRecherche: string = '';
  pageCourante: number = 1;
  cartesParPage: number = 6;
  ngOnInit(): void {
    const data = localStorage.getItem('membres');
    if (data) {
      this.membres = JSON.parse(data);
    }

    const annees = localStorage.getItem('anneesMembres');
    if (annees) {
      this.anneesDisponibles = JSON.parse(annees);
    } else {
      const anneeActuelle = new Date().getFullYear();
      this.anneesDisponibles = [anneeActuelle];
    }

    // ✅ Maintenant seulement on peut appeler initMembre
    this.nouveauMembre = this.initMembre();
  }

  initMembre(): Membre {
    return {
      id: 0,
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      statut: '',
      paiementsParAnnee: {}
    };
  }

  ouvrirFormulaire() {
    this.formulaireVisible = true;
    this.nouveauMembre = this.initMembre();
    document.body.style.overflow = 'hidden';
  }

  fermerFormulaire() {
    this.formulaireVisible = false;
    this.modifierId = null;
    document.body.style.overflow = 'auto';
  }

  ajouterMembre() {
    const newId = this.membres.length ? Math.max(...this.membres.map(m => m.id)) + 1 : 1;
    const membre: Membre = { ...this.nouveauMembre, id: newId };
    this.membres.push(membre);
    this.sauvegarder();
    this.formulaireVisible = false;
  }

  editerMembre(membre: Membre) {
    this.nouveauMembre = JSON.parse(JSON.stringify(membre));
    this.modifierId = membre.id;
    this.formulaireVisible = true;
  }

  validerModification() {
    const index = this.membres.findIndex(m => m.id === this.modifierId);
    if (index !== -1) {
      this.membres[index] = { ...this.nouveauMembre };
      this.sauvegarder();
    }
    this.modifierId = null;
    this.formulaireVisible = false;
  }

  supprimerMembre(id: number) {
    this.membres = this.membres.filter(m => m.id !== id);
    this.sauvegarder();
  }

  ouvrirFiche(membre: any) {
    this.membreSelectionne = membre;
    this.ficheVisible = true;
  }

  fermerFiche() {
    this.ficheVisible = false;
    this.membreSelectionne = null;
  }
  telechargerPDF() {
    const element = document.getElementById('fiche-membre');
    if (!element) {
      console.error("Élément 'fiche-membre' introuvable !");
      return;
    }

    html2canvas(element).then((canvas: HTMLCanvasElement) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = (canvas.height * pageWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, pageHeight);
      pdf.save(`fiche_membre_${this.membreSelectionne.nom}.pdf`);
    }).catch(error => {
      console.error("Erreur lors de la génération du PDF :", error);
    });
  }





  envoyerEmail(email: string) {
    window.open(`https://mail.google.com/mail/u/0/?ogbl#inbox?compose=new/${email}`, '_blank');
  }

  envoyerWhatsApp(telephone: string) {
    const tel = telephone.replace(/\s+/g, '');
    window.open(`https://wa.me/${tel}`, '_blank');
  }

  getAnneesMembre(membre: Membre): number[] {
    return Object.keys(membre.paiementsParAnnee).map(Number).sort();
  }

  ajouterAnneeMembre(membre: Membre) {
    const annee = membre.anneeTemp;
    if (annee && !(annee in membre.paiementsParAnnee)) {
      membre.paiementsParAnnee[annee] = false;
      membre.anneeTemp = undefined;
      this.sauvegarder();
    }
  }

  supprimerAnneeMembre(membre: Membre, annee: number) {
    delete membre.paiementsParAnnee[annee];
    this.sauvegarder();
    
  }

  get membresFiltres(): Membre[] {
    if (!this.termeRecherche?.trim()) {
      return this.membres;
    }

    const terme = this.termeRecherche.trim().toLowerCase();
    return this.membres.filter(m =>
      `${m.nom} ${m.prenom}`.toLowerCase().includes(terme)
    );
  }
get membresFiltresPagines(): Membre[] {
  const membresFiltres = this.membresFiltres;
  const totalPages = Math.ceil(membresFiltres.length / this.cartesParPage);
  if (this.pageCourante > totalPages) {
    this.pageCourante = totalPages || 1;
  }
  const start = (this.pageCourante - 1) * this.cartesParPage;
  const end = start + this.cartesParPage;
  return membresFiltres.slice(start, end);
}

get nombreTotalPages(): number {
  return Math.ceil(this.membresFiltres.length / this.cartesParPage);
}

scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
changerPage(page: number) {
  this.pageCourante = page;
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

  sauvegarder() {
    localStorage.setItem('membres', JSON.stringify(this.membres));
     const totalPages = Math.ceil(this.membresFiltres.length / this.cartesParPage);
  if (this.pageCourante > totalPages) {
    this.pageCourante = totalPages || 1;
  }
  }
}
