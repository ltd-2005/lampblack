import home from './home.js';
import { storiesIndex, story } from './stories.js';
import { talesIndex, tale } from './tales.js';
import { servicesIndex, service } from './services.js';
import { roomsIndex, room } from './rooms.js';
import { about, team, contact, notFound } from './misc.js';
import { STORIES, TALES, SERVICES, ROOMS } from '../data.js';

const title = (list) => (p) => (list.find((x) => x.slug === p.slug) || {}).title || 'Not found';
const one = (id, page, label) => ({ id, match: (parts) => (parts.length === 1 && parts[0] === id ? {} : null), page, label: () => label });
const detail = (id, list, page) => ({ id: id + '-detail', match: (parts) => (parts.length === 2 && parts[0] === id && list.some((x) => x.slug === parts[1]) ? { slug: parts[1] } : null), page, label: title(list) });

export const routes = [
  { id: 'home', match: (parts) => (parts.length === 0 ? {} : null), page: home, label: () => 'Lampblack' },
  one('stories', storiesIndex, 'Stories'), detail('stories', STORIES, story),
  one('tales', talesIndex, 'Tales'), detail('tales', TALES, tale),
  one('services', servicesIndex, 'Services'), detail('services', SERVICES, service),
  one('rooms', roomsIndex, 'Rooms'), detail('rooms', ROOMS, room),
  one('about', about, 'About'), one('team', team, 'Team'), one('contact', contact, 'Contact'),
  { id: '404', match: () => null, page: notFound, label: () => 'Not found' },
];
