import { Routes } from '@angular/router';

import { EntreprisesComponent } from '../../pages/entreprises/entreprises.component';
import { MembresBureauxComponent } from '../../pages/membres-bureaux/membres-bureaux.component';
import { CirculationComponent } from '../../pages/circulation/circulation.component';
import { GraphiqueComponent } from '../../pages/graphique/graphique.component';
import { HomeComponent } from '../../home/home.component';
import { UserComponent } from '../../user/user.component';
import { TablesComponent } from '../../tables/tables.component';
import { TypographyComponent } from '../../typography/typography.component';
import { IconsComponent } from '../../icons/icons.component';
import { MapsComponent } from '../../maps/maps.component';
import { NotificationsComponent } from '../../notifications/notifications.component';
import { UpgradeComponent } from '../../upgrade/upgrade.component';

export const AdminLayoutRoutes: Routes = [
    { path: 'dashboard', component: HomeComponent },
    { path: 'entreprises', component: EntreprisesComponent },
    { path: 'membres-bureaux', component: MembresBureauxComponent },
    { path: 'circulation', component: CirculationComponent },
    { path: 'graphique', component: GraphiqueComponent },
    { path: 'user', component: UserComponent },
    { path: 'table', component: TablesComponent },
    { path: 'typography', component: TypographyComponent },
    { path: 'icons', component: IconsComponent },
    { path: 'maps', component: MapsComponent },
    { path: 'notifications', component: NotificationsComponent },
    { path: 'upgrade', component: UpgradeComponent },

];
