const { getMenus, saveMenu, updateMenu, deleteMenu } = require('../menuRepository');

async function listMenus(req, res) {
  const menus = await getMenus();
  return res.json({ data: menus });
}

async function storeMenu(req, res) {
  const menu = {
    name: req.body.name,
    price: Number(req.body.price),
    stock: Number(req.body.stock)
  };

  const menuId = await saveMenu(menu);

  return res.status(201).json({
    message: 'Menu berhasil ditambahkan',
    data: {
      id: menuId,
      ...menu
    }
  });
}

async function editMenu(req, res) {
  const menu = {
    name: req.body.name,
    price: Number(req.body.price),
    stock: Number(req.body.stock),
    is_available: req.body.is_available === false ? 0 : 1
  };

  const result = await updateMenu(Number(req.params.id), menu);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Menu tidak ditemukan' });
  }

  return res.json({ message: 'Menu berhasil diubah' });
}

async function removeMenu(req, res) {
  const result = await deleteMenu(Number(req.params.id));

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Menu tidak ditemukan' });
  }

  return res.json({ message: 'Menu berhasil dihapus' });
}

module.exports = {
  listMenus,
  storeMenu,
  editMenu,
  removeMenu
};
