import winterGlobeBackdropUrl from '../assets/images/winter_globe_backdrop_1797976772870.jpg';
import predUnicornUrl from '../assets/images/pred_unicorn_1797976774123.jpg';
import predDragonUrl from '../assets/images/pred_dragon_1797976775529.jpg';
import predSnowmanUrl from '../assets/images/pred_snowman_1797976774368.jpg';
import predWizardUrl from '../assets/images/pred_wizard_1797976775746.jpg';
import predPenguinUrl from '../assets/images/pred_penguin_1797976777677.jpg';

export interface PredictionItem {
  id: number;
  title: string;
  text: string;
  /** Optional generated 3D illustration path for featured characters */
  imageUrl?: string;
  /** Key used for custom 3D-shaded SVG fairytale illustration when imageUrl is not set */
  artworkKey:
    | 'unicorn'
    | 'dragon'
    | 'snowman'
    | 'wizard'
    | 'snowflake'
    | 'book'
    | 'wand'
    | 'pillow'
    | 'star'
    | 'bell'
    | 'penguin'
    | 'rainbow'
    | 'gift'
    | 'mittens'
    | 'moon';
  /** Soft inner radial glow behind the illustration inside the snow globe */
  glowGradient: string;
  /** Subtle tint color for the unlocked charm frame */
  accentHex: string;
}

export const WINTER_GLOBE_BACKDROP_URL = winterGlobeBackdropUrl;

export const PREDICTIONS: PredictionItem[] = [
  {
    id: 1,
    title: 'Єдиноріг',
    text: 'Твоя уява здатна перетворити звичайний день на справжню казку!',
    imageUrl: predUnicornUrl,
    artworkKey: 'unicorn',
    glowGradient: 'radial-gradient(circle, rgba(235, 224, 255, 0.92) 0%, rgba(206, 228, 255, 0.55) 55%, rgba(255,255,255,0) 80%)',
    accentHex: '#9E8AD6',
  },
  {
    id: 2,
    title: 'Беззубик',
    text: 'Попереду пригода! Не бійся бути сміливим і пробувати нове!',
    imageUrl: predDragonUrl,
    artworkKey: 'dragon',
    glowGradient: 'radial-gradient(circle, rgba(215, 232, 255, 0.92) 0%, rgba(220, 210, 248, 0.58) 55%, rgba(255,255,255,0) 80%)',
    accentHex: '#4E8275',
  },
  {
    id: 3,
    title: 'Олаф',
    text: 'Твій сміх сьогодні може зігріти навіть найхолодніший день!',
    imageUrl: predSnowmanUrl,
    artworkKey: 'snowman',
    glowGradient: 'radial-gradient(circle, rgba(228, 244, 255, 0.95) 0%, rgba(200, 225, 248, 0.55) 55%, rgba(255,255,255,0) 80%)',
    accentHex: '#5A9BD4',
  },
  {
    id: 4,
    title: 'Гаррі Поттер',
    text: 'Твоя допитливість — справжня суперсила. Не припиняй досліджувати!',
    imageUrl: predWizardUrl,
    artworkKey: 'wizard',
    glowGradient: 'radial-gradient(circle, rgba(235, 224, 255, 0.92) 0%, rgba(250, 232, 185, 0.52) 55%, rgba(255,255,255,0) 80%)',
    accentHex: '#8E619A',
  },
  {
    id: 5,
    title: 'Сніжинка',
    text: 'Ти неповторний! У світі немає іншої такої сніжинки, як ти!',
    artworkKey: 'snowflake',
    glowGradient: 'radial-gradient(circle, rgba(225, 244, 255, 0.95) 0%, rgba(212, 226, 252, 0.6) 55%, rgba(255,255,255,0) 80%)',
    accentHex: '#63A8DC',
  },
  {
    id: 6,
    title: 'Чарівна книга',
    text: 'На тебе чекає цікаве відкриття. Можливо, саме сьогодні!',
    artworkKey: 'book',
    glowGradient: 'radial-gradient(circle, rgba(242, 230, 255, 0.95) 0%, rgba(252, 234, 184, 0.55) 58%, rgba(255,255,255,0) 80%)',
    accentHex: '#8C74C8',
  },
  {
    id: 7,
    title: 'Чарівна паличка',
    text: 'Сьогодні твоя маленька ідея може перетворитися на щось велике!',
    artworkKey: 'wand',
    glowGradient: 'radial-gradient(circle, rgba(255, 244, 212, 0.95) 0%, rgba(228, 216, 255, 0.58) 58%, rgba(255,255,255,0) 80%)',
    accentHex: '#C99738',
  },
  {
    id: 8,
    title: "М'яка подушка",
    text: 'Не забувай відпочивати. Навіть супергероям потрібна перерва!',
    artworkKey: 'pillow',
    glowGradient: 'radial-gradient(circle, rgba(235, 228, 255, 0.96) 0%, rgba(212, 236, 255, 0.62) 58%, rgba(255,255,255,0) 80%)',
    accentHex: '#9A8CC9',
  },
  {
    id: 9,
    title: 'Золота зірка',
    text: 'На тебе чекає момент, коли ти зможеш собою пишатися!',
    artworkKey: 'star',
    glowGradient: 'radial-gradient(circle, rgba(255, 245, 206, 0.96) 0%, rgba(220, 232, 252, 0.52) 58%, rgba(255,255,255,0) 80%)',
    accentHex: '#D19A2E',
  },
  {
    id: 10,
    title: 'Срібний дзвіночок',
    text: 'Скоро почуєш щось приємне. Усміхнися наперед!',
    artworkKey: 'bell',
    glowGradient: 'radial-gradient(circle, rgba(235, 243, 252, 0.96) 0%, rgba(210, 224, 244, 0.6) 58%, rgba(255,255,255,0) 80%)',
    accentHex: '#7B90AC',
  },
  {
    id: 11,
    title: 'Пінгвін',
    text: 'Навіть маленькі кроки ведуть до великих відкриттів!',
    imageUrl: predPenguinUrl,
    artworkKey: 'penguin',
    glowGradient: 'radial-gradient(circle, rgba(225, 240, 255, 0.94) 0%, rgba(226, 218, 250, 0.58) 56%, rgba(255,255,255,0) 80%)',
    accentHex: '#7A82C9',
  },
  {
    id: 12,
    title: 'Веселка',
    text: "Після складного дня завжди може з'явитися щось хороше!",
    artworkKey: 'rainbow',
    glowGradient: 'radial-gradient(circle, rgba(244, 238, 255, 0.95) 0%, rgba(212, 240, 255, 0.62) 58%, rgba(255,255,255,0) 80%)',
    accentHex: '#8088CE',
  },
  {
    id: 13,
    title: 'Таємничий подарунок',
    text: 'Приготуйся до несподіваного сюрпризу!',
    artworkKey: 'gift',
    glowGradient: 'radial-gradient(circle, rgba(246, 232, 252, 0.96) 0%, rgba(252, 235, 198, 0.55) 58%, rgba(255,255,255,0) 80%)',
    accentHex: '#B680C4',
  },
  {
    id: 14,
    title: 'Теплі рукавички',
    text: 'Твоє добре слово комусь сьогодні дуже потрібне!',
    artworkKey: 'mittens',
    glowGradient: 'radial-gradient(circle, rgba(228, 241, 255, 0.96) 0%, rgba(235, 224, 250, 0.62) 58%, rgba(255,255,255,0) 80%)',
    accentHex: '#7A8BC7',
  },
  {
    id: 15,
    title: 'Чарівний місяць',
    text: 'Дозволь собі помріяти. Великі пригоди починаються з мрій!',
    artworkKey: 'moon',
    glowGradient: 'radial-gradient(circle, rgba(252, 242, 212, 0.94) 0%, rgba(218, 212, 250, 0.64) 58%, rgba(255,255,255,0) 80%)',
    accentHex: '#B8953E',
  },
];
