import { Component, OnInit } from '@angular/core';
import { ChartConfiguration, ChartType } from 'chart.js';

@Component({
  selector: 'app-graphique',
  templateUrl: './graphique.component.html',
  styleUrls: ['./graphique.component.scss']
})
export class GraphiqueComponent implements OnInit {

  barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
  };

  barChartType: ChartType = 'bar';

  barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Somme des frais totaux (DT)',
        backgroundColor: '#42A5F5',
      }
    ]
  };

  ngOnInit(): void {
    this.genererDonneesParAnnee();
  }

  genererDonneesParAnnee() {
    const entreprises = JSON.parse(localStorage.getItem('entreprises') || '[]');
    const donneesParAnnee: { [annee: number]: number } = {};

    entreprises.forEach((e: any) => {
      const annee = e.annees;
      const frais = Number(e.fraisPaiement) || 0;

      if (annee) {
        donneesParAnnee[annee] = (donneesParAnnee[annee] || 0) + frais;
      }
    });

    const anneesTriees = Object.keys(donneesParAnnee).sort(); // ex: ['2020', '2021', ...]
    this.barChartData.labels = anneesTriees;
    this.barChartData.datasets[0].data = anneesTriees.map(annee => donneesParAnnee[Number(annee)]);
  }
}
