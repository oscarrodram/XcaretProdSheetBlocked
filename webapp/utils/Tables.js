sap.ui.define([
    "com/xcaret/productsheet/utils/Services",
    "com/xcaret/productsheet/utils/Images"
], function (Services, Images) {
    "use strict";

    return {
        setInfoFromMaterial : function(Controller, oSelectedItems){
            let oModel = Controller.getView().getModel("JSONModel");
            let aMaterialListData = oModel.getProperty("/MaterialList") || [];
            let sHost = Services.getHost();
            let iCounterItem = aMaterialListData.length > 0 ? aMaterialListData.length * 10 : 0;
            for(let oSelectedItem of oSelectedItems){
                let sPath = oSelectedItem.getPath();
                let oProperty = oModel.getProperty(`${sPath}`);
                let oMaterial = aMaterialListData.some(item => item.MATNR === `${oProperty.MATNR}` );
                if(oMaterial) continue;
                iCounterItem += 10;
                let oMaterialList = {
                    sPath : sPath,
                    POSNR : iCounterItem,
                    IMAGE : ``,
                    MENGE : 1,
                    MATNR : oProperty.MATNR,
                    STATUSP : "1",
                    MAT_NAME : oProperty.NAME,
                    MAT_MEINS : oProperty.MEINS,
                    UM : oProperty.MEINS,
                    UM_DESC : oProperty.UM_DESC,
                    BRA_DESC : oProperty.BRA_DESC,
                    MOD_DESC : oProperty.MOD_DESC,
                    MAT_DIMS : oProperty.GROES,
                    CAT_DESC : oProperty.CAT_DESC,
                    FAM_DESC : oProperty.FAM_DESC,
                    MAT_ACT_FIJ : oProperty.ASSET,
                    MAT_STAND : oProperty.STAND,
                    MAT_PATR : oProperty.PATR
                }
                aMaterialListData.push(oMaterialList);
            }
            oModel.setProperty("/MaterialList", aMaterialListData);
            Images.setImages(aMaterialListData, oModel);
        }
    };
});