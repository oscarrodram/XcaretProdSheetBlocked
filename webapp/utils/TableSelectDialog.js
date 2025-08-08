sap.ui.define([
    "sap/m/TableSelectDialog",
    "sap/m/Column",
    "sap/m/Label",
    "sap/m/ColumnListItem",
    "sap/m/FormattedText",
    "com/xcaret/productsheet/utils/I18n",
	"sap/m/ObjectIdentifier",
    "sap/m/Text",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "com/xcaret/productsheet/utils/Tables"
], function (TableSelectDialog, Column, Label, ColumnListItem, FormattedText, I18n, 
        ObjectIdentifier, Text, Filter, FilterOperator, Tables) {
    "use strict";

    return {
        CreateMaterial: function(Controller){
            let i18n = I18n.getTranslations(Controller);
            let oModel = Controller.getView().getModel("JSONModel");
            if(!Controller._oMaterialDialog){
                Controller._oMaterialDialog = new TableSelectDialog({
                    title: "Material",
                    multiSelect: true,
                    columns: [
                        new Column({
                            header: new Label({ text: i18n.getText("I_TSD_Material")}), 
                            minScreenWidth: "Tablet", demandPopin: true
                        }),
                        new Column({
                            header: new Label({ text: i18n.getText("I_TSD_UnitMeasure")}), 
                            minScreenWidth: "Tablet", demandPopin: true
                        }),
                        new Column({
                            header: new Label({ text: i18n.getText("I_TSD_Brand")}), 
                            minScreenWidth: "Tablet", demandPopin: true
                        })
                        ,new Column({
                            header: new Label({ text: i18n.getText("I_TSD_Model")}), 
                            minScreenWidth: "Tablet", demandPopin: true
                        })
                        ,new Column({
                            header: new Label({ text: i18n.getText("I_TSD_Category")}), 
                            minScreenWidth: "Tablet", demandPopin: true
                        })
                        ,new Column({
                            header: new Label({ text: i18n.getText("I_TSD_Family")}), 
                            minScreenWidth: "Tablet", demandPopin: true
                        })
                    ],
                    items: {
                        path: `/Material`,
                        template: new ColumnListItem({
                            selected: "{Selected}",
                            cells: [ 
                                new ObjectIdentifier({title: "{NAME}", text: "{MATNR}"}),
                                new ObjectIdentifier({title: "{UM_DESC}", text: "{MEINS}"}),
                                new Text({text: "{BRA_DESC}"}),
                                new Text({text: "{MOD_DESC}"}),
                                new Text({text: "{CAT_DESC}"}),
                                new Text({text: "{FAM_DESC}"}),
                            ]
                        })
                    },
                    search: function(oEvent) { // Search Event
                        const sValue = oEvent.getParameter("value");
                        const oBinding = oEvent.getSource().getBinding("items");
    
                        if (sValue) {
                            const aFilters = [
                                new Filter("NAME", FilterOperator.Contains, sValue),
                                new Filter("MATNR", FilterOperator.Contains, sValue),
                                new Filter("BRA_DESC", FilterOperator.Contains, sValue),
                                new Filter("MOD_DESC", FilterOperator.Contains, sValue),
                                new Filter("CAT_DESC", FilterOperator.Contains, sValue),
                                new Filter("FAM_DESC", FilterOperator.Contains, sValue),
                            ];
                            oBinding.filter(new Filter(aFilters, false)); // OR
                        } else {
                            oBinding.filter([]);
                        }
                    },
                    liveChange: function(oEvent) { // Confirm Button
                        const sValue = oEvent.getParameter("value");
                        const oBinding = oEvent.getSource().getBinding("items");
    
                        if (sValue) {
                            const aFilters = [
                                new Filter("NAME", FilterOperator.Contains, sValue),
                                new Filter("MATNR", FilterOperator.Contains, sValue),
                                new Filter("BRA_DESC", FilterOperator.Contains, sValue),
                                new Filter("MOD_DESC", FilterOperator.Contains, sValue),
                                new Filter("CAT_DESC", FilterOperator.Contains, sValue),
                                new Filter("FAM_DESC", FilterOperator.Contains, sValue),
                            ];
                            oBinding.filter(new Filter(aFilters, false)); // OR
                        } else {
                            oBinding.filter([]);
                        }
                    },
                    confirm: function(oEvent) { // Confirm Button
                        let oSelectedContext = oEvent.getParameters().selectedContexts;
                        Tables.setInfoFromMaterial(Controller, oSelectedContext);
                        Controller._oMaterialDialog.close();
                    },
                    cancel: function(oEvent){ // Cancel Button
                        Controller._oMaterialDialog.close();
                    },
                    updateFinished: function(oEvent){
                        let oModel = Controller.getView().getModel("JSONModel");
                        let aMaterialList = oModel.getProperty("/MaterialList") || [];
                        let aMaterials = oModel.getProperty("/Material") || [];
                        for(let oMaterial of aMaterialList){
                            let iIndex = aMaterials.findIndex(material => material.MATNR === oMaterial.MATNR);
                            if(iIndex === -1) continue;
                            oModel.setProperty(`/Material/${iIndex}/Selected`, true);
                        }
                    }
                });
                Controller._oMaterialDialog.setModel(oModel);
            }
            Controller._oMaterialDialog.open(null);
        },
    };
});