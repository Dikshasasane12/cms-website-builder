import type { SavedTemplate } from './templateTypes';

export const DEFAULT_TEMPLATES: SavedTemplate[] = [
    {
        id: 'default-hero-stats',
        name: 'Hero + Stats',
        data: {
            canvasHeight: 520,
            children: [
                { type: 'Text', content: { text: 'Grow your business with us' }, style: { xPercent: 10, yPercent: 8, widthPercent: 80, heightPercent: 18, fontSize: 40, fontWeight: '700', textAlign: 'center' } },
                { type: 'Text', content: { text: 'Simple, reliable services built for your customers.' }, style: { xPercent: 20, yPercent: 28, widthPercent: 60, heightPercent: 12, fontSize: 18, color: '#4b5563', textAlign: 'center' } },
                { type: 'Button', content: { label: 'Get Started' }, style: { xPercent: 40, yPercent: 44, widthPercent: 20, heightPercent: 9 } },
                { type: 'Counter', style: { xPercent: 5, yPercent: 62, widthPercent: 90, heightPercent: 30 } },
            ],
        },
    },
    {
        id: 'default-faq',
        name: 'FAQ Section',
        data: {
            canvasHeight: 520,
            children: [
                { type: 'Text', content: { text: 'Frequently Asked Questions' }, style: { xPercent: 10, yPercent: 6, widthPercent: 80, heightPercent: 14, fontSize: 32, fontWeight: '700', textAlign: 'center' } },
                { type: 'Faq', style: { xPercent: 15, yPercent: 24, widthPercent: 70, heightPercent: 68 } },
            ],
        },
    },
    {
        id: 'default-services',
        name: 'Our Services',
        data: {
            canvasHeight: 480,
            children: [
                { type: 'Text', content: { text: 'What we offer' }, style: { xPercent: 10, yPercent: 6, widthPercent: 80, heightPercent: 14, fontSize: 32, fontWeight: '700', textAlign: 'center' } },
                { type: 'CardGrid', style: { xPercent: 5, yPercent: 26, widthPercent: 90, heightPercent: 62 } },
            ],
        },
    },
    {
        id: 'default-stats-bar',
        name: 'Stats Bar',
        data: {
            canvasHeight: 260,
            children: [
                { type: 'Text', content: { text: 'Trusted by customers' }, style: { xPercent: 10, yPercent: 8, widthPercent: 80, heightPercent: 20, fontSize: 28, fontWeight: '700', textAlign: 'center' } },
                { type: 'Counter', style: { xPercent: 5, yPercent: 36, widthPercent: 90, heightPercent: 54 } },
            ],
        },
    },
    {
        id: 'default-contact',
        name: 'Contact Us',
        data: {
            canvasHeight: 560,
            children: [
                { type: 'Text', content: { text: 'Get in touch' }, style: { xPercent: 5, yPercent: 5, widthPercent: 90, heightPercent: 12, fontSize: 32, fontWeight: '700', textAlign: 'center' } },
                { type: 'Form', style: { xPercent: 5, yPercent: 22, widthPercent: 44, heightPercent: 70 } },
                { type: 'LocationMap', style: { xPercent: 52, yPercent: 22, widthPercent: 43, heightPercent: 70 } },
            ],
        },
    },
];