// Inyandiko z'impapuro z'ubufasha n'iz'ikigo, mu Kinyarwanda. Shape imwe n'iya en.ts.
// Bisubirwemo n'umuntu uvuga Kinyarwanda kavukire mbere yo gutangaza.
import type { PagesContent } from "./en";

export const rw: PagesContent = {
  about: {
    title: "Ibyerekeye {store}",
    description: "{store} igurisha telefoni, mudasobwa n'ibikoresho by'ikoranabuhanga by'umwimerere mu Rwanda, bifite garanti kandi bigezwa vuba.",
    lead: "Turi iduka ry'ibikoresho by'ikoranabuhanga i Kigali rifite intego imwe yoroshye: ibikoresho by'umwimerere ku giciro gikwiye, bikugezwaho vuba, n'abantu ushobora kubona igihe ukeneye ubufasha.",
    sections: [
      {
        title: "Impamvu twatangiye",
        paragraphs: [
          "Kugura telefoni cyangwa mudasobwa ntibikwiye kuba urusimbi. Abantu benshi mu Rwanda bagura ibyiganano, ibikoresho byakoreshejwe bigurishwa nk'ibishya, cyangwa garanti itubahirizwa.",
          "{store} igurisha gusa ibicuruzwa by'umwimerere biva ku bagabuzi bizewe. Buri gikoresho kirasuzumwa mbere yo kuva mu iduka, kandi buri giciro cyerekanwa neza mu mafaranga y'u Rwanda.",
        ],
      },
      {
        title: "Ibyo tukwizeza",
        list: [
          "Ibikoresho 100% by'umwimerere, bishya kandi bifunze keretse byanditswe ko byakoreshejwe",
          "Garanti yanditse kuri buri gikoresho",
          "Kugezwaho uwo munsi cyangwa bukeye i Kigali, n'iminsi 1–3 mu zindi ntara",
          "Wishyura uko ushaka: MTN MoMo, Airtel Money cyangwa amafaranga ugejejweho",
          "Gusubiza mu minsi 7 niba igikoresho gifite ikibazo",
          "Abantu nyabo kuri WhatsApp no kuri telefoni, kuva ku wa mbere kugeza ku wa gatandatu",
        ],
      },
      {
        title: "Uko dukora",
        paragraphs: [
          "Tugura ku bagabuzi bemewe no ku batumiza bemerewe, kandi tubika nimero iranga buri gikoresho (IMEI kuri telefoni). Niba ukeneye kwerekana aho igikoresho cyawe cyaturutse, twagufasha.",
          "Iyo watumije, turaguhamagara kugira ngo twemeze ibisobanuro, tugategura ibyo watumije, maze umumotari wacu akabikugezaho. Ushobora gusuzuma igikoresho imbere y'umumotari mbere yo kwishyura mu ntoki.",
        ],
      },
      {
        title: "Aho twabona",
        paragraphs: ["Iduka ryacu riri {address}. Ushobora no kuhafatira ibyo watumije ku buntu. Duhamagare kuri {phone} cyangwa utwandikire kuri {email}."],
      },
    ],
  },
  delivery: {
    title: "Kugeza no kwishyura",
    description: "Ibiciro byo kugeza, igihe bifata n'uburyo bwo kwishyura ku byo watumije kuri {store} mu Rwanda.",
    lead: "Tugeza ibicuruzwa mu Rwanda hose. Dore uko bigura, igihe bifata n'uburyo wakwishyura.",
    sections: [
      {
        title: "Ibiciro byo kugeza",
        list: [
          "I Kigali: {kigaliFee}",
          "Mu zindi ntara: {provincesFee}",
          "Kugeza ku buntu ku byo watumije birenze {freeFrom}",
          "Kwifatira mu iduka: buri gihe ni ubuntu",
        ],
      },
      {
        title: "Igihe bifata",
        list: [
          "I Kigali: uwo munsi ku byemejwe mbere ya saa cyenda (15:00), bitaba ibyo bukeye",
          "Mu zindi ntara: iminsi y'akazi 1 kugeza kuri 3, binyuze ku mumotari wacu cyangwa ku modoka zitwara ibintu zizewe",
          "Tugeza kuva ku wa mbere kugeza ku wa gatandatu. Turaguhamagara mbere y'uko umumotari ahaguruka.",
        ],
      },
      {
        title: "Uburyo bwo kwishyura",
        list: [
          "MTN MoMo: wishyura kuri interineti igihe utumiza, cyangwa ukande *182*8*1*{momoCode}# nyuma yo gutumiza",
          "Airtel Money: wishyura kuri interineti igihe utumiza, cyangwa wohereze amafaranga kuri nimero yacu ya Airtel igaragara ku rupapuro rw'ibyo watumije",
          "Kwishyura ugejejweho: wishyura umumotari igihe ubonye ibyo watumije (na MoMo icyo gihe birakunda)",
        ],
      },
      {
        title: "Nyuma yo gutumiza",
        list: [
          "Uhabwa nimero y'ibyo watumije, n'ubutumwa bugufi (SMS) niba watanze nimero ya telefoni",
          "Turaguhamagara kugira ngo twemeze ibyo watumije n'aho tubikugezaho",
          "Ibyo watumije birapfunyikwa, bigasuzumwa, bikoherezwa",
          "Ushobora gukurikirana aho bigeze ku rupapuro rw'ibyo watumije cyangwa kuri Kurikirana ibyo watumije",
        ],
      },
    ],
  },
  returns: {
    title: "Gusubiza na garanti",
    description: "Garanti ya {store} n'amabwiriza yo gusubiza mu minsi 7 ibikoresho bifite ikibazo.",
    lead: "Buri gikoresho tugurisha gifite garanti. Niba hari ikitagenda neza, tuzagikemura.",
    sections: [
      {
        title: "Gusubiza mu minsi 7 ibikoresho bifite ikibazo",
        paragraphs: [
          "Niba igikoresho cyawe kigize ikibazo mu minsi 7 nyuma yo kukigezwaho, kigarure cyangwa udusabe kuza kugitwara. Nyuma yo kugisuzuma, turagisimbuza cyangwa tukagusubiza amafaranga yose, mu buryo wishyuyemo.",
          "Turagusaba kubika agakarito, ibikoresho biherekeza n'inyemezabwishyu, kandi ntukure ibirango by'umutekano.",
        ],
      },
      {
        title: "Garanti",
        paragraphs: [
          "Igihe cya garanti cyerekanwa kuri buri rupapuro rw'igicuruzwa (akenshi amezi 6 kugeza kuri 24). Ireba ibibazo biturutse ku ikorwa: igikoresho kireka gukora, ntikigire umuriro, cyangwa igice cyacyo kigapfa mu mikoreshereze isanzwe.",
          "Mu gihe cya garanti, dukoresha igikoresho binyuze ku kigo cy'ikirango cyangwa ku batekinisiye bacu, cyangwa tukagisimbuza niba kidashobora gukorwa.",
        ],
      },
      {
        title: "Uko wasaba",
        list: [
          "Twandikire kuri WhatsApp cyangwa uhamagare {phone} uduhe nimero y'ibyo watumije",
          "Tubwire ikibazo; videwo ngufi irafasha",
          "Zana igikoresho mu iduka cyangwa tuze kugitwara i Kigali",
          "Tukumenyesha mu minsi y'akazi 2 niba cyakozwe, cyasimbujwe cyangwa wasubijwe amafaranga",
        ],
      },
      {
        title: "Ibitarebwa na garanti",
        list: [
          "Ibyangiritse kubera kugwa, amazi cyangwa ibindi bisukika, keretse igikoresho cyagurishijwe nk'igihangana n'amazi kandi cyakoreshejwe uko uwagikoze abyemera",
          "Ecran zamenetse n'ibyangiritse nyuma yo kugezwaho",
          "Ibikoresho byafunguwe cyangwa byakoreshejwe n'undi muntu",
          "Gusaza bisanzwe, nk'imirongo cyangwa batiri isaza nyuma y'amezi ya mbere",
          "Guhindura igitekerezo ku bikoresho byafunguwe kandi byatangiye gukoreshwa",
        ],
      },
    ],
  },
  privacy: {
    title: "Politiki y'ibanga",
    description: "Uko {store} ikusanya, ikoresha kandi irinda amakuru yawe bwite.",
    lead: "Dukusanya gusa ibyo dukeneye kugira ngo tukugezeho ibyo watumije no kukwitaho, kandi ntitugurisha amakuru yawe.",
    updated: "18 Ukuboza 2026",
    sections: [
      {
        title: "Ibyo dukusanya",
        list: [
          "Izina ryawe, nimero ya telefoni na imeri niba wayitanze",
          "Aho tukugereza ibyo watumije n'ibisobanuro uha umumotari",
          "Ibyo watumije, uko wishyuye na nimero iranga ubwishyu",
          "Ubutumwa utwoherereza kuri WhatsApp, SMS cyangwa imeri",
        ],
      },
      {
        title: "Icyo tuyakoresha",
        list: [
          "Kwemeza, kugeza no gukurikirana ibyo watumije, harimo n'ibisabwa kuri garanti",
          "Kukoherereza amakuru y'aho ibyo watumije bigeze kuri SMS, WhatsApp cyangwa imeri",
          "Kubika inyandiko itegeko risaba ku bucuruzi n'imisoro",
          "Gukumira uburiganya no kurinda umutekano w'iduka",
        ],
      },
      {
        title: "Abo tuyasangiza",
        paragraphs: [
          "Gusa abantu na serivisi bikenewe kugira ngo tugukorere: abamotari bacu n'abatwara ibintu, utanga serivisi z'ubwishyu (ku bwishyu bwa MoMo na Airtel Money kuri interineti) na serivisi zohereza SMS, ubutumwa bwa WhatsApp n'imeri zacu. Bemerewe gukoresha amakuru yawe kuri iyo mpamvu gusa.",
          "Ntitugurisha cyangwa ngo dukodeshe amakuru yawe bwite, kandi ntituyasangiza abamamaza.",
        ],
      },
      {
        title: "Kuri telefoni yawe",
        paragraphs: [
          "Igitebo cyawe, ibyo wakunze n'urutonde rwo kugereranya bibikwa ku gikoresho cyawe, si kuri seriveri zacu. Dukoresha cookie nto kugira ngo twibuke ururimi rwawe, kandi porogaramu y'iduka ibika kopi y'impapuro wasuye kugira ngo zikore nta interineti.",
        ],
      },
      {
        title: "Igihe tuyabika",
        paragraphs: ["Tubika inyandiko z'ibyatumijwe igihe cyose itegeko risaba ku ibaruramari n'imisoro, andi makuru tukayasiba cyangwa tukayagira atamenyekana igihe tutakiyakeneye."],
      },
      {
        title: "Uburenganzira bwawe",
        paragraphs: [
          "Hakurikijwe itegeko ry'u Rwanda rirengera amakuru bwite n'ubuzima bwite, ushobora gusaba kureba amakuru tukubikiye, kuyakosora, cyangwa kuyasiba igihe tutagikeneye kuyabika. Andika kuri {email} cyangwa uhamagare {phone}; dusubiza mu minsi 30.",
        ],
      },
    ],
  },
  terms: {
    title: "Amabwiriza y'igurisha",
    description: "Amabwiriza akurikizwa iyo uguze kuri {store}.",
    lead: "Aya mabwiriza akurikizwa kuri buri tumiza rikorewe ku rubuga rwacu. Turagusaba kuyasoma mbere yo gutumiza.",
    updated: "18 Ukuboza 2026",
    sections: [
      {
        title: "Ibiciro",
        paragraphs: [
          "Ibiciro biri mu mafaranga y'u Rwanda (RWF) kandi birimo TVA aho ikenewe. Igiciro cyo kugeza cyerekanwa mbere yo kwemeza itumiza. Ibiciro bya nyuma n'ibihari byemezwa igihe utumije.",
        ],
      },
      {
        title: "Itumiza",
        paragraphs: [
          "Itumiza ryawe ni icyifuzo cyo kugura. Riba ntakuka iyo turyemeje kuri telefoni cyangwa ku butumwa. Niba igicuruzwa kibuze cyangwa gifite igiciro kitari cyo, turakumenyesha kandi ushobora guhindura cyangwa guhagarika itumiza nta kiguzi.",
        ],
      },
      {
        title: "Kwishyura",
        paragraphs: [
          "Ushobora kwishyura ukoresheje MTN MoMo, Airtel Money cyangwa amafaranga ugejejweho. Ubwishyu bwo kuri interineti bukorwa n'utanga serivisi z'ubwishyu; ntitubona kandi ntitubika umubare wawe w'ibanga (PIN).",
        ],
      },
      {
        title: "Kugeza",
        paragraphs: [
          "Tugeza aho watanze igihe utumiza. Suzuma igikoresho n'ibiherekeza igihe ubyakiriye, ubwire umumotari ako kanya niba hari ikibura cyangwa cyangiritse. Reba Kugeza no kwishyura ku biciro n'igihe bifata.",
        ],
      },
      {
        title: "Gusubiza na garanti",
        paragraphs: ["Ibikoresho bifite ikibazo bishobora gusubizwa mu minsi 7, kandi buri gikoresho gifite garanti. Ibisobanuro biri ku rupapuro rwa Gusubiza na garanti."],
      },
      {
        title: "Inshingano",
        paragraphs: [
          "Dufite inshingano yo kukugezaho ibicuruzwa watumije bimeze nk'uko byasobanuwe. Ntitubazwa igihombo giturutse ku gukoresha igikoresho mu buryo uwagikoze atemera, cyangwa gutinda kudaturutse kuri twe.",
        ],
      },
      {
        title: "Itegeko",
        paragraphs: ["Aya mabwiriza agengwa n'amategeko y'u Rwanda. Niba tudashoboye gukemura ikibazo hamwe, gishobora gushyikirizwa inkiko zibifitiye ububasha i Kigali."],
      },
    ],
  },
  faq: {
    title: "Ibibazo bikunze kubazwa",
    description: "Ibisubizo ku byerekeye gutumiza, kugeza, kwishyura na garanti kuri {store}.",
    lead: "Ibisubizo byihuse ku bibazo twumva kenshi. Ntubonye icyawe? Twandikire kuri WhatsApp.",
    groups: [
      {
        title: "Gutumiza no kugeza",
        items: [
          { q: "Kugeza bifata igihe kingana iki?", a: "I Kigali, uwo munsi ku byemejwe mbere ya saa cyenda (15:00), bitaba ibyo bukeye. Mu zindi ntara bifata iminsi y'akazi 1 kugeza kuri 3." },
          { q: "Kugeza bigura angahe?", a: "{kigaliFee} i Kigali na {provincesFee} mu zindi ntara. Kugeza ni ubuntu ku byo watumije birenze {freeFrom}, kandi kwifatira mu iduka ni ubuntu buri gihe." },
          { q: "Nakurikirana nte ibyo natumije?", a: "Fungura ihuriro riri mu butumwa bugufi bwemeza, cyangwa ujye kuri Kurikirana ibyo watumije wandike nimero y'ibyo watumije na nimero ya telefoni." },
          { q: "Nshobora guhindura cyangwa guhagarika ibyo natumije?", a: "Yego, mbere y'uko biva mu iduka. Duhamagare cyangwa utwandikire kuri WhatsApp uduhe nimero y'ibyo watumije." },
        ],
      },
      {
        title: "Kwishyura",
        items: [
          { q: "Ni ubuhe buryo bwo kwishyura mwemera?", a: "MTN MoMo, Airtel Money n'amafaranga ugejejweho. Ushobora no kwishyura na MoMo igihe umumotari ahageze." },
          { q: "Kwishyura kuri interineti nta kibazo?", a: "Nta kibazo. Ubwishyu bwo kuri interineti bunyura ku utanga serivisi z'ubwishyu wemewe, kandi wemeza ukoresheje PIN yawe kuri telefoni yawe. Ntituzigera tugusaba PIN yawe." },
          { q: "Nzabona inyemezabwishyu?", a: "Yego. Urupapuro rw'ibyo watumije ni inyemezabwishyu yawe, kandi dushobora kohereza fagitire iriho izina ryawe cyangwa iry'ikigo cyawe ubisabye." },
        ],
      },
      {
        title: "Ibicuruzwa na garanti",
        items: [
          { q: "Ibicuruzwa byanyu ni iby'umwimerere?", a: "Yego. Tugurisha gusa ibicuruzwa by'umwimerere biva ku bagabuzi bemewe n'abatumiza bemerewe. Ibikoresho ni bishya kandi bifunze keretse byanditswe ko byakoreshejwe." },
          { q: "Garanti ireba iki?", a: "Ibibazo biturutse ku ikorwa mu gihe cya garanti cyerekanwa ku rupapuro rw'igicuruzwa. Ibyangiritse kubera kugwa cyangwa ibisukika ntibirebwa nayo." },
          { q: "Bigenda bite niba igikoresho cyanjye gifite ikibazo?", a: "Tubimenyeshe mu minsi 7 nyuma yo kukigezwaho, tukagisimbuza cyangwa tukagusubiza amafaranga. Nyuma y'aho, garanti irakurikizwa." },
          { q: "Mwamfasha guhitamo?", a: "Birumvikana. Twoherereze ingengo y'imari yawe n'ibyo ukeneye kuri WhatsApp, tugutoranyirize ibyiza. Ushobora no kugereranya ibikoresho bigera kuri 3 ku rubuga." },
        ],
      },
    ],
  },
  contact: {
    title: "Twandikire",
    description: "Hamagara, andika kuri WhatsApp, ohereza imeri cyangwa usure {store} i Kigali.",
    lead: "Ufite ikibazo ku gicuruzwa, ku byo watumije cyangwa kuri garanti? Twishimiye kugufasha.",
    whatsappText: "Muraho {store}, mfite ikibazo.",
    responseTime: "Akenshi dusubiza mu isaha imwe mu masaha y'akazi.",
  },
};
