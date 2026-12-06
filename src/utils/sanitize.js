// Minimal HTML sanitizer for the rich text description field.
// Removes dangerous elements and attributes (scripts, inline handlers, javascript: URLs).

const BLOCKED_TAGS = 'script,style,iframe,object,embed,link,meta,form,input,button,textarea,select';
const URL_ATTRS = ['href', 'src', 'xlink:href', 'formaction'];

export function sanitizeHtml(html = '') {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.body.querySelectorAll(BLOCKED_TAGS).forEach((node) => node.remove());

    doc.body.querySelectorAll('*').forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
            const name = attr.name.toLowerCase();
            const value = attr.value.trim().toLowerCase();
            const isHandler = name.startsWith('on');
            const isStyle = name === 'style';
            const isUnsafeUrl =
                URL_ATTRS.includes(name) && (value.startsWith('javascript:') || value.startsWith('data:'));
            if (isHandler || isStyle || isUnsafeUrl) el.removeAttribute(attr.name);
        });
    });

    return doc.body.innerHTML;
}

export function htmlToText(html = '') {
    if (!html) return '';
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return (doc.body.textContent || '').trim();
}
