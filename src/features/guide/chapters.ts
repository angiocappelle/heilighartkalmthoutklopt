export type GuideAudience = "leerling" | "leerkracht";

export type GuideChapter = {
  id: string;
  title: string;
  href: string;
  steps: string[];
};

export const guide: Record<GuideAudience, GuideChapter[]> = {
  leerling: [
    {
      id: "start",
      title: "Startpagina",
      href: "/",
      steps: [
        "Na het aanmelden kom je op Start. Links staan de mededelingen, in het midden de week en rechts de schoolinfo.",
        "In het menu staan de pagina's. Links opent de sites die de school heeft gezet.",
      ],
    },
    {
      id: "berichten",
      title: "Berichten",
      href: "/berichten",
      steps: [
        "Berichten is je postvak. Ongelezen berichten krijgen een bolletje in de balk.",
        "Met het plusteken schrijf je een bericht. Typ een naam, kies een mailgroep, of voeg een bestand toe.",
        "Ouders zien de berichten die naar hen zijn gestuurd, niet je hele postvak. Zij antwoorden alleen de leerkracht, ze starten geen nieuw gesprek.",
      ],
    },
    {
      id: "planner",
      title: "Planner",
      href: "/planner",
      steps: [
        "De planner opent meteen op de agenda van de week.",
        "Klik een leeg vak om een to do te zetten. Die staat in de agenda en in Nog te doen.",
        "Geef een vak een kleur. Die kleur zie alleen jij.",
        "Filter op enkel toetsen of enkel taken als je wilt studeren.",
        "Een taak uit een vak verschijnt hier ook, met de deadline.",
        "Bij een lesuur kan een korte opmerking van de leerkracht staan. Die zie jij en je ouders. Het is geen zorgfiche.",
      ],
    },
    {
      id: "vakken",
      title: "Vakken",
      href: "/vakken",
      steps: [
        "Elk vak bundelt nieuws, documenten, links, de uploadzone en oefeningen.",
        "Een taak lever je in bij Uploadzone. Na de deadline staat er te laat.",
        "Een oefening mag je herhalen. Een toets maar één keer, soms met een tijdslimiet.",
      ],
    },
    {
      id: "punten",
      title: "Punten en rapport",
      href: "/punten",
      steps: [
        "Bij Punten zie je je resultaten per vak en per periode, zodra de leerkracht ze vrijgeeft. Een cijfer kan pas later zichtbaar worden.",
        "Tijdens de examens kan de school de cijfers tijdelijk verbergen. Het officiële rapport blijft apart.",
        "Een rapport zie je pas als de school die periode publiceert.",
        "Ouders zien dezelfde punten en hetzelfde rapport als jij.",
      ],
    },
    {
      id: "afwezig",
      title: "Afwezigheden",
      href: "/afwezigheden",
      steps: [
        "Je ziet per periode of je aanwezig, te laat of afwezig was.",
        "Een gewettigde afwezigheid zet het secretariaat, bijvoorbeeld na een doktersbriefje.",
      ],
    },
    {
      id: "profiel",
      title: "Profiel en ouders",
      href: "/profiel",
      steps: [
        "Je ziet je gegevens, klas en foto. Telefoon en foto wijzig je zelf.",
        "Bij Belletje kies je wat er bovenaan verschijnt: berichten, planner of punten. Er gaat geen mail uit.",
        "In je profiel vul je twee ouderaccounts in: naam en e-mail. Zij kunnen dan meekijken.",
        "Je wachtwoord wijzig je daar ook. De school kan het wissen; je krijgt dan een mail met een knop om zelf een nieuw te kiezen.",
        "Oudercontact hoort bij je ouders. Zij boeken een uur in hun eigen profiel. Jij ziet die uren niet. Het secretariaat kan je daar een mail over sturen.",
        "Vorig schooljaar blijft later inkijkbaar, ook als het nieuwe jaar al bezig is.",
      ],
    },
  ],
  leerkracht: [
    {
      id: "start",
      title: "Startpagina",
      href: "/",
      steps: [
        "Start is het scherm na het aanmelden. Beheerders passen de kaders aan met het potlood, de weekkalender met Kalender aanpassen, en de kaarten links of rechts.",
        "Het menu bovenaan bundelt alles. Vink aan wat je in de balk wilt houden. Start blijft altijd staan.",
        "Het bel-icoon toont je ongelezen berichten. Het vraagteken opent deze handleiding.",
      ],
    },
    {
      id: "planner",
      title: "Planner en lesuren",
      href: "/planner",
      steps: [
        "De agenda staat meteen open. Klik een uur: extra les met onderwerp en klas, een to do, of een vergadering.",
        "Een to do of vergadering komt vanzelf in de agenda en blijft in de lijst ernaast.",
        "Collega's voor een vergadering zoek je op naam.",
        "Geef een vak een kleur. Die kleur is alleen voor jouw planner.",
        "Bij een lesuur vul je het lesonderwerp en het huiswerk in, en een korte opmerking per leerling. Die is geen zorgfiche.",
        "Een toets of taak krijgt een soort: groot, klein, examen of iets om niet te vergeten.",
        "Een nieuw Untis-bestand werkt het rooster bij. Lesonderwerp en taken blijven aan hetzelfde uur hangen.",
        "Met de zoekbalk bekijk je de planner van een andere klas, leerling of collega.",
      ],
    },
    {
      id: "aanwezig",
      title: "Aanwezigheden",
      href: "/afwezigheden",
      steps: [
        "Open het lesuur. Elke leerling staat standaard aanwezig.",
        "Tik de foto: groen is aanwezig, oranje is te laat, rood is afwezig.",
        "Bevestig de lijst. Het secretariaat ziet meteen wie afwezig is na het eerste en na het vijfde lesuur.",
      ],
    },
    {
      id: "vak",
      title: "Vakomgeving",
      href: "/vakken",
      steps: [
        "Geef je een vak aan meerdere klassen van hetzelfde jaar, dan upload je documenten en links één keer. Een ander jaar is een apart vak.",
        "Bij Klassen en collega's hang je zelf een klas aan je vak, of je voegt een collega toe die het vak ook geeft.",
        "Bij Documenten zet je je bestanden. Bij Links zet je sites die leerlingen in de les nodig hebben.",
        "In de uploadzone leveren leerlingen taken in. Jij geeft feedback en een cijfer terug.",
        "Een oefening verbeter je automatisch. Een open vraag kijk je zelf na.",
      ],
    },
    {
      id: "punten",
      title: "Punten",
      href: "/punten",
      steps: [
        "Maak eerst een periode, daarna een toets met een maximum en een gewicht.",
        "Bij Zichtbaar vanaf kies je wanneer leerlingen het cijfer zien. Leeg betekent meteen.",
        "Tijdens de examens kan een beheerder alle punten verbergen voor leerlingen en ouders. Jij ziet ze nog. Het rapport publiceren blijft een aparte knop.",
        "In de tabel is een onvoldoende rood. Tab gaat naar de volgende leerling.",
        "Het gemiddelde telt elk punt om naar een score op 20, en daarna het gewicht.",
      ],
    },
    {
      id: "rapport",
      title: "Rapportcommentaar",
      href: "/rapporten",
      steps: [
        "Vakcommentaar schrijf je alleen voor de vakken die jij geeft. Dat staat naast het vak.",
        "De klassenraad is een apart blok. Die tekst zien en wijzigen alleen de titularissen van die klas.",
        "Het logo links bovenaan wijzig je bij de lay-out van het rapport.",
        "Leerlingen zien het rapport pas na publicatie.",
      ],
    },
    {
      id: "zorg",
      title: "Zorg",
      href: "/zorg",
      steps: [
        "Open de map van de klas en dan de leerling.",
        "Een vertrouwelijke fiche zien enkel jij, het zorgteam en de directie.",
        "STICORDI-maatregelen zet je bij de leerling, zodat een nieuwe leerkracht ze meteen ziet.",
      ],
    },
    {
      id: "profiel",
      title: "Eigen profiel",
      href: "/profiel",
      steps: [
        "Je ziet je gegevens, vakken en klassen. Telefoon en foto pas je zelf aan.",
        "Bij Belletje kies je wat er bovenaan verschijnt. Er gaat geen mail uit.",
        "Je wachtwoord wijzig je onder Wachtwoord. Andere sessies worden dan afgemeld.",
      ],
    },
    {
      id: "oudercontact",
      title: "Oudercontact",
      href: "/oudercontact",
      steps: [
        "Ouders boeken zelf een vrij kwartier in hun profiel. Ze vullen hun naam in.",
        "Jij ziet een korte kalender: uur, ouder en leerling.",
        "Een pauze vraag je aan. De administratie plant die in, bijvoorbeeld een half uur. Zelf dichtdoen kan niet.",
        "Ongeveer 24 uur op voorhand staat de afspraak in het belletje. Er gaat geen mail uit.",
      ],
    },
    {
      id: "beheer",
      title: "Beheer, alleen voor administrators",
      href: "/profiel",
      steps: [
        "Leerlingen en leerkrachten beheer je onder Profiel. Bij een leerling zie je ook de ouderprofielen. Bij een leerkracht zie je of de tweestapsverificatie aan staat.",
        "Een wachtwoord wissen doe je onder Beveiliging. De persoon krijgt een mail met een knop en kiest zelf een nieuw wachtwoord.",
        "Toolbox haalt de leerlingenlijst op. Punten en commentaar worden daarbij niet overschreven.",
        "Het volgend schooljaar zet je klaar zonder het lopende jaar te sluiten. Leerlingen blijven tot de start het oude jaar zien, en daarna nog via Vorig schooljaar.",
        "Tweestapsverificatie is verplicht voor beheerders en leerkrachten, bij elke aanmelding. Bij het aanzetten krijg je 8 herstelcodes. Een andere beheerder kan iemands authenticator uitzetten onder Beveiliging.",
        "Onder Beveiliging staat een logboek van punten, afwezigheden, zorgfiches en wachtwoorden.",
        "Links beheer je onder Links: een naam en een adres. Aangevinkt staan ze in het menu en op de startpagina.",
        "Mailgroepen maak je onder Mailgroepen. Een groep kan een vak zijn, of iets als secretariaat en ICT. In een bericht kies je die groep in één keer.",
        "Oudercontact zet je klaar met datum, van en tot. De avond blijft dicht tot je pauzes hebt ingepland en ze openzet voor ouders.",
        "Een nieuw Untis-rooster op de planner houdt lesonderwerpen en taken bij.",
      ],
    },
  ],
};
