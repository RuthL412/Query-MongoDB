db.m_kontrak_pengadaan.aggregate([
  {
    $match: {
      noKontrak: {
        $in: ["nomorKOntrak"],
      },
    },
  },
  {
    $unwind: {
      path: "$materials",
      includeArrayIndex: "indexDetail",
    },
  },
  {
    $group: {
      _id: {
        noKontrak: "$_id",
        supplierName: "$supplierName",
        qtyKHS: "$materials.jumlahSuplai",
        skuId: "$materials.skuId",
        skuId: "$materials.skuId",
        noKontrak: "$noKontrak",
        index: "$indexDetail",
      },
    },
  },
  {
    $project: {
      _id: 0,
      noKontrak: "$_id._id",
      supplierName: "$_id.supplierName",
      qtyKHS: "$_id.qtyKHS",
      skuId: "$_id.skuId",
      noKontrak: "$_id.noKontrak",
      index: "$_id.index",
    },
  },
  { $sort: { index: 1 } },
  { $match: { skuId: { $in: [] } } },
]);
