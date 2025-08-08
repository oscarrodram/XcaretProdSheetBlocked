sap.ui.define([
    "sap/m/SelectDialog",
    "sap/m/StandardListItem",
    "sap/m/Token",
    "sap/ui/model/Filter",
    "sap/ui/model/json/JSONModel"
], function (SelectDialog, StandardListItem, Token, Filter, JSONModel) {
    "use strict";

    return {
        Create: function(oEvent, oController, sDialogKey, sModelPath, sTitleDialog, sTitleKey, sDescription, sFilterParam){
            let oMultiInputFilter = oEvent.getSource();
            let dialogProp = `_${sDialogKey}Dialog`;
            if (!oController[dialogProp]) {
                oController[dialogProp] = new SelectDialog({
                    title: `${sTitleDialog}`,
                    multiSelect: true,
                    items: {
                        path: `/${sModelPath}`,
                        template: new StandardListItem({
                            title: `${sTitleKey}`,
                            description: sDescription ? `${sDescription}` : undefined
                        })
                    },
                    confirm: function(oEvent) {
                        let selectedItems = oEvent.getParameter("selectedItems");
                        if (!selectedItems) return;
                        oMultiInputFilter.removeAllTokens();
                        for (let selectedItem of selectedItems) {
                            let token = new Token({
                                key: selectedItem.getDescription() || selectedItem.getTitle(),
                                text: selectedItem.getTitle()
                            });
                            oMultiInputFilter.addToken(token);
                        }
                        oEvent.getSource().close(); // Aquí solo se cierra, no se destruye
                    },
                    search: function(oEvent) {
                        let sValue = oEvent.getParameter("value");
                        let oFilter = new Filter(sFilterParam, sap.ui.model.FilterOperator.Contains, sValue);
                        oEvent.getSource().getBinding("items").filter([oFilter]);
                    },
                    cancel: function(oEvent) {
                        oEvent.getSource().close(); // También solo cierra
                    }
                });

                // Set model solo la primera vez
                //oController[dialogProp].setModel(oController.getView().getModel("JSONModel"));
            }
            let oModel = oController.getView().getModel("JSONModel");
            oController[dialogProp].setModel(oModel);
            oController[dialogProp].open();
        }
    };
});