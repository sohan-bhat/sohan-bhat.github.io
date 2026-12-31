import { watchBar } from './bar';
import { slideRow } from './row';
import { floatHead } from './head';
import { openTabs } from './tabs';
import { openPhoto } from './photo';
import { openMail } from './email';
import { countReads } from './counts';
import { setYear } from './year';
import { moveSkeletons } from './skeleton';
import { fetchAhead } from './ahead';
import tiles from './tiles';
import videos from './video';

// What a page does beyond showing itself. Each script looks for its own part
// of the page and stops where there is none, so every page runs them all.
export default function start() {
    watchBar();
    slideRow();
    floatHead();
    openTabs();
    openPhoto();
    openMail();
    tiles();
    videos();
    countReads();
    setYear();
    moveSkeletons();
    fetchAhead();
}
