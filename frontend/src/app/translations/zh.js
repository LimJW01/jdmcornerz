// Every module's translations in one download.
const files = import.meta.glob('@/**/translations/zh.json', { eager: true, import: 'default' })

export default Object.assign({}, ...Object.values(files))
