sap.ui.define([
    "com/xcaret/productsheet/utils/Services",
    "com/xcaret/productsheet/utils/Users"
], function (Services, Users) {
    "use strict";

    return {
        createProductSheet: async function(oController){
            let oView = oController.getView();
            let oModel = oView.getModel("JSONModel");
            let oModelProductSheet = oModel.getProperty("/ProductSheet");

            await Services.getRange(oController);
            let oRange = oModel.getProperty("/Range");

            let oProductSheets = [];
            let oProductSheet = {};

            // Template ID
            oProductSheet.ID_HOJA = oRange.COUNT;

            // Name Description
            oProductSheet.NAME = oModelProductSheet.NAME;

            // User Info
            let oUser = Users.getUserInfo();
            // Creation User
            oProductSheet.ERNAME = oUser.sUserId;

            // Date Info
            let oDateTime = new Date();
            let oDate = oDateTime.toISOString().split("T")[0];
            // Creation Date
            oProductSheet.ERDATE = oDate;

            // Modifier User
            oProductSheet.MODIF = oUser.sUserId;

            // Modifier Date
            oProductSheet.MODAT = oDate;

            // Status
            oProductSheet.STATUS = "1";

            // Items
            let oMaterials = oModel.getProperty("/MaterialList");
            oProductSheet.Items = [];
            for(let oMaterial of oMaterials){
                let oItem = {};
                // Template ID
                oItem.ID_HOJA = oRange.COUNT,

                // Item ID
                oItem.POSNR = oMaterial.POSNR;

                // Material ID
                oItem.MATNR = oMaterial.MATNR;

                // Quantity
                oItem.MENGE = oMaterial.MENGE;

                // Creation User
                oItem.ERNAME = oProductSheet.ERNAME;

                // Creation Date
                oItem.ERDATE = oProductSheet.ERDATE;

                // Modifier User
                oItem.MODIF = oProductSheet.MODIF;

                // Modifier Date
                oItem.MODAT = oProductSheet.MODAT;

                // Item Status
                oItem.STATUSP = oMaterial.STATUSP;

                oProductSheet.Items.push(oItem);
            }
            oProductSheets.push(oProductSheet);
            return oProductSheets;
        },

        updateProductSheet: function(oController){
            let oView = oController.getView();
            let oModel = oView.getModel("JSONModel");
            let oModelProductSheet = oModel.getProperty("/ProductSheet");

            //await Services.getRange(oController);
            //let oRange = oModel.getProperty("/Range");

            //let oProductSheets = [];
            let oProductSheet = {};

            // Template ID
            //oProductSheet.ID_HOJA = oRange.COUNT;

            // Name Description
            oProductSheet.NAME = oModelProductSheet.NAME;

            // User Info
            let oUser = Users.getUserInfo();
            // Creation User
            //oProductSheet.ERNAME = oUser.sUserId;

            // Date Info
            let oDateTime = new Date();
            let oDate = oDateTime.toISOString().split("T")[0];
            // Creation Date
            //oProductSheet.ERDATE = oDate;

            // Modifier User
            oProductSheet.MODIF = oUser.sUserId;

            // Modifier Date
            oProductSheet.MODAT = oDate;

            // Status
            oProductSheet.STATUS = oModelProductSheet.STATUS;

            // Items
            let oMaterials = oModel.getProperty("/MaterialList");
            oProductSheet.Items = [];
            for(let oMaterial of oMaterials){
                let oItem = {};
                // Template ID
                //oItem.ID_HOJA = oRange.COUNT,

                // Item ID
                oItem.POSNR = oMaterial.POSNR;

                // Material ID
                oItem.MATNR = oMaterial.MATNR;

                // Quantity
                oItem.MENGE = oMaterial.MENGE;

                // Creation User
                //oItem.ERNAME = oProductSheet.ERNAME;

                // Creation Date
                //oItem.ERDATE = oProductSheet.ERDATE;

                // Modifier User
                oItem.MODIF = oProductSheet.MODIF;

                // Modifier Date
                oItem.MODAT = oProductSheet.MODAT;

                // Item Status
                oItem.STATUSP = oMaterial.STATUSP;

                oProductSheet.Items.push(oItem);
            }
            //oProductSheets.push(oProductSheet);
            return oProductSheet;
        },

        GetRange: function(oController){
            let oModel = oController.getView().getModel("JSONModel");
            let oModelRanges = oModel.getProperty("/Range");
            //let oModelRanges = Model.getModel(oController, "/Range");
            let Count = parseInt(oModelRanges.COUNT) + 1;
            let aRange = { COUNT: Count };
            return aRange;
        },

        CreateSession: function(oController){
            let oModel = oController.getView().getModel("JSONModel");
            let oDocument = oModel.getProperty("/ProductSheet");
            let oUser = Users.getUserInfo();
            let oSessions = [];
            let oSession = { 
                TABLE_NAME: "T0HDP",
                INT_ID: oDocument.ID_HOJA,
                LAST_TIME: Date.now(),
                ERNAM: oUser.sUserId,
                ACTIVE: "X"
            }
            oSessions.push(oSession);
            return oSessions;
        },

        UpdateSession: function(oController){
            let oModel = oController.getView().getModel("JSONModel");
            let oDocument = oModel.getProperty("/ProductSheet");
            let oUser = Users.getUserInfo();
            let oSessions = [];
            let oSession = { 
                TABLE_NAME: "T0HDP",
                INT_ID: oDocument.ID_HOJA,
                LAST_TIME: Date.now().toString(),
                ERNAM: oUser.sUserId,
                ACTIVE: "X"
            }
            oSessions.push(oSession);
            return oSessions;
        }
    };
});