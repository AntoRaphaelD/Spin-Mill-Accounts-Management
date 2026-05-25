function PanelTitle({ title, icon: Icon }) {
  return <h2 className="panel-title">{Icon && <span className="title-icon"><Icon /></span>} {title}</h2>
}

export default PanelTitle
