sap.ui.define([
    "com/xcaret/productsheet/utils/Services"
], function (Services) {
    "use strict";

    return {
        setImages: function(aMaterialListData, oModel){
            let sHost = Services.getHost();
            for (let item of aMaterialListData) {
                if (item.IMAGE) continue;
                const imageUrl = `${sHost}/ImageMaterial/${item.MATNR}`;
                const img = new Image();
            
                img.onload = () => {
                    const index = aMaterialListData.findIndex(entry => entry.MATNR === item.MATNR);
                    if (index >= 0) {
                        oModel.setProperty(`/MaterialList/${index}/IMAGE`, imageUrl);
                    }
                };
            
                img.onerror = () => {
                    const index = aMaterialListData.findIndex(entry => entry.MATNR === item.MATNR);
                    if (index >= 0) {
                        oModel.setProperty(`/MaterialList/${index}/IMAGE`, "");
                    }
                };
            
                img.src = imageUrl;
            }
        },
    };
});