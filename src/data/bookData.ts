import coverImage from '../assets/images/cover.webp';
import page1Bg from '../assets/images/page1_bg.jpg';
import page2Bg from '../assets/images/page2_bg.jpg';
import page3Photo from '../assets/images/page3_photo.jpg';
import page4LetterEyes from '../assets/images/page4_letter_eyes.webp';
import page5Photo from '../assets/images/page5_photo.jpg';
import page6LetterChild from '../assets/images/page6_letter_child.webp';
import page7PhotoBack from '../assets/images/page7_photo_back.jpg';

export type LetterParagraph = {
  kind: 'lead' | 'salutation' | 'body' | 'signature';
  text: string;
  secondaryLine?: string;
};

export type BookPageSpec =
  | {
      id: string;
      type: 'letter';
      variant: 'page1' | 'page2';
      src: string;
      alt: string;
      paragraphs: LetterParagraph[];
    }
  | {
      id: string;
      type: 'photo';
      src: string;
      alt: string;
      caption?: string;
    }
  | {
      id: string;
      type: 'image-page';
      src: string;
      alt: string;
    };

export const COVER_IMAGE = coverImage;
export const COVER_ALT = 'Portada del libro: Feliz primer mes mi niña';

export const BOOK_PAGES: BookPageSpec[] = [
  {
    id: 'page-1',
    type: 'letter',
    variant: 'page1',
    src: page1Bg,
    alt: 'Primera página interior',
    paragraphs: [
      {
        kind: 'lead',
        text: 'Para la niña que convirtió la distancia en una razón más para amar. ❤️',
      },
      {
        kind: 'salutation',
        text: 'Mi amor:',
      },
      {
        kind: 'body',
        text: 'Hoy cumplimos nuestro primer mes, y aunque para algunas personas treinta días puedan parecer poquito, para mí han sido treinta días descubriendo lo bonito que puede ser tener a alguien como tú en mi vida.',
      },
      {
        kind: 'body',
        text: 'A veces me pongo a pensar en lo curioso que es todo esto: tú allá y yo aquí, dos personas bajo el mismo cielo, con tantos kilómetros de por medio y, aun así, con tantas ganas de compartirlo todo. Me encantaría poder aparecer de repente frente a ti, abrazarte por la espalda, llenarte de besitos y decirte al oído cuánto te amo, sin tener que despedirme mirando una pantalla.',
      },
      {
        kind: 'body',
        text: 'Pero mientras llega ese día, quiero que sepas algo: no hay distancia que me haga sentir que estás menos presente. Estás en mis pensamientos cuando despierto, en mis sonrisas más inesperadas, en las canciones que me recuerdan a ti y hasta en esos pequeños momentos en los que desearía tenerte a mi lado para contarte cualquier tontería.',
      },
      {
        kind: 'body',
        text: 'No sé cómo explicarte lo especial que eres para mí. Llegaste a mi vida y, sin hacer demasiado ruido, comenzaste a convertir días normales en días que tienen algo bonito que esperar. Me has hecho sentir querido, acompañado y afortunado de poder llamarte mi novia. Y si hay algo que quiero cuidar con todo mi corazón, es esto que estamos construyendo.',
      },
      {
        kind: 'body',
        text: 'No voy a prometerte que nunca tendremos días difíciles, porque sería mentirte. Pero sí quiero prometerte que no quiero salir corriendo cuando las cosas se compliquen. Quiero aprender de ti, escucharte, comprenderte, hacerte reír cuando el mundo te pese y recordarte, incluso en tus días más grises, que tienes a alguien que te ama muchísimo.',
      },
    ],
  },
  {
    id: 'page-2',
    type: 'letter',
    variant: 'page2',
    src: page2Bg,
    alt: 'Segunda página interior',
    paragraphs: [
      {
        kind: 'body',
        text: 'Y tengo un sueño que guardo con especial cariño: el día en que ya no tengamos que decirnos «ojalá estuvieras aquí». El día en que pueda verte caminar hacia mí, abrazarte tan fuerte que se me olviden todos los kilómetros que nos separaron y agradecerle a la vida por haberme permitido llegar hasta ti.',
      },
      {
        kind: 'body',
        text: 'Este es apenas nuestro primer mes, mi niña. Todavía nos quedan muchísimas fotografías por tomar, lugares por conocer, risas por compartir, cumpleaños por celebrar y abrazos que algún día dejaremos de imaginar.',
      },
      {
        kind: 'body',
        text: 'Si pudiera elegir nuevamente, entre millones de personas y miles de caminos, volvería a encontrar el tuyo. Porque no quiero simplemente vivir momentos bonitos contigo; quiero construir una historia de la que algún día podamos mirar atrás y decir: «Valió la pena cada kilómetro».',
      },
      {
        kind: 'body',
        text: 'Feliz primer mes, mi amor. Gracias por existir, por quererme y por permitirme quererte de esta manera tan bonita.',
      },
      {
        kind: 'body',
        text: 'Te amo, y si el destino nos regaló la oportunidad de encontrarnos, yo quiero poner de mi parte para que tengamos muchísimas razones para seguir eligiéndonos.',
      },
      {
        kind: 'signature',
        text: 'Con todo mi amor,',
        secondaryLine: 'Tu niño, que te ama desde lejos y sueña con abrazarte de cerca. ❤️',
      },
    ],
  },
  {
    id: 'page-3',
    type: 'photo',
    src: page3Photo,
    alt: 'Foto de recuerdo',
  },
  {
    id: 'page-4',
    type: 'image-page',
    src: page4LetterEyes,
    alt: 'Si los diamantes pudieran mirar, tendrían tus ojitos; si las perlas pudieran sonreír, tendrían la dulzura de tus cachetitos. Tu rostro parece un paisaje que la naturaleza tardó siglos en crear, de esos que uno contempla y jamás se cansa. Hay piedras preciosas que valen fortunas, cielos que parecen pintados por los ángeles y jardines llenos de flores extraordinarias... pero, amor mío, ninguno tiene algo tan bonito como tú. Porque entre todas las maravillas que existen en este mundo, mi favorita siempre tendrá tus ojitos, tu carita y esa belleza tan tuya que no se parece a ninguna otra.',
  },
  {
    id: 'page-5',
    type: 'photo',
    src: page5Photo,
    alt: 'Foto de recuerdo',
  },
  {
    id: 'page-6',
    type: 'image-page',
    src: page6LetterChild,
    alt: 'Antes de que nuestros caminos se encontraran… Mira esa pequeñita de la fotografía… Si pudiera viajar en el tiempo, me acercaría a ella para decirle que algún día alguien contemplaría su sonrisa como uno de los paisajes más bonitos del universo. Que esos ojitos, que alguna vez miraban el mundo con tanta inocencia, terminarían convirtiéndose en mi lugar favorito para perderme. Que sus cachetitos serían más preciosos que cualquier diamante y que su existencia sería un regalo que ni las estrellas podrían igualar. Ojalá hubiera podido conocerla desde entonces, pero me alegra haber llegado a su vida ahora porque, entre tantas casualidades de este inmenso universo, tuve la fortuna de encontrarme con la niña de aquella fotografía convertida en la mujer que hoy amo.',
  },
  {
    id: 'page-7',
    type: 'photo',
    src: page7PhotoBack,
    alt: 'Foto de recuerdo',
  },
];
