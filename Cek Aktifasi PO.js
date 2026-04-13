// Query ini digunakan untuk mengecek apakah PO (purchase Order) layak untuk di ekskusi "Aktifasi PO"

db.t_purchase_order.aggregate([
  {
    $match: {
      _id: {
        $in: [""],
      },
      //
    },
  },
  {
    $unwind: "$details",
  },
  {
    $group: {
      _id: {
        _id: "$_id",
        supplierId: "$supplierId",
        supplierName: "$supplierName",
        buyerId: "$buyerId",
        buyerName: "$buyerName",
        trxType: "$trxType",
        sku: "$details.sku",
        noAlokasi: "$details.noAlokasi",
        status: "$status",
      },
      qty: {
        $sum: "$details.qty",
      },
    },
  },
  {
    $lookup: {
      from: "m_new_alokasi_bulanan_kontrak_unit",
      let: {
        alokasi: "$_id.noAlokasi",
        supplier: "$_id.supplierId",
        buyer: "$_id.buyerId",
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                {
                  $eq: ["$noAlokasi", "$$alokasi"],
                },
                {
                  $eq: ["$buyerId", "$$buyer"],
                },
                {
                  $eq: ["$supplierId", "$$supplier"],
                },
              ],
            },
          },
        },
        {
          $addFields: {
            bulan_sekarang: {
              $month: "$$NOW",
            },
          },
        },
        {
          $addFields: {
            data_dibawah_bulan_sekarang: {
              $filter: {
                input: "$listBreakdown",
                as: "item",
                cond: {
                  $lte: ["$$item.bulan", "$bulan_sekarang"],
                },
              },
            },
          },
        },
        {
          $addFields: {
            total_qty: {
              $sum: "$data_dibawah_bulan_sekarang.availableQuota",
            },
          },
        },
        {
          $project: {
            noAlokasi: "$noAlokasi",
            stockSiapPesan: "$total_qty",
            quota: "$quota",
          },
        },
      ],
      as: "bulanan",
    },
  },
  {
    $lookup: {
      from: "m_new_alokasi_kontrak_unit",
      let: {
        alokasi: "$_id.noAlokasi",
        supplier: "$_id.supplierId",
        buyer: "$_id.buyerId",
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                {
                  $eq: ["$noAlokasi", "$$alokasi"],
                },
                {
                  $eq: ["$buyerId", "$$buyer"],
                },
                {
                  $eq: ["$supplierId", "$$supplier"],
                },
              ],
            },
          },
        },
        {
          $project: {
            noAlokasi: "$noAlokasi",
            stockSiapPesan: "$availableQuota",
            quota: "$quota",
          },
        },
      ],
      as: "inEx",
    },
  },
  {
    $addFields: {
      alokasiUnit: {
        $cond: {
          if: { $eq: ["$_id.trxType", "BULANAN"] },
          then: "$bulanan",
          else: "$inEx",
        },
      },
    },
  },
  {
    $unwind: "$alokasiUnit",
  },
  {
    $project: {
      _id: "$_id._id",
      supplierName: "$_id.supplierName",
      buyerName: "$_id.buyerName",
      //            sku: "$_id.sku",
      noAlokasi: "$_id.noAlokasi",
      sku: "$_id.sku",
      status: "$_id.status",
      qty: "$qty",
      stockSiapPesan: "$alokasiUnit.stockSiapPesan",
      quota: "$alokasiUnit.quota",
      keterangan: {
        $cond: {
          if: {
            $gte: ["$alokasiUnit.stockSiapPesan", "$qty"],
          },
          then: "AMAN",
          else: {
            $concat: [
              "$_id._id",
              " tidak dapat diaktivasi, stock siap pesan pada Alokasi ",
              "$_id.noAlokasi",
              " tidak memenuhi qty PO.",
            ],
          },
        },
      },
    },
  },
  //		{$match:{
  //		noAlokasi:"NA20250108-102950",
  //		status:/reject/i
  //		}},

  {
    $sort: {
      //            supplierName: 1,
      status: 1,
    },
  },
]);
