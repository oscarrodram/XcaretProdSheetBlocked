sap.ui.define([
    "com/xcaret/productsheet/utils/I18n",
    "sap/m/Dialog",
    "sap/m/library",
    "sap/ui/core/library",
    "sap/m/Text",
    "sap/m/Button"
], function (I18n, Dialog, Library, CoreLibrary, Text, Button) {
    "use strict";

    var ButtonType = Library.ButtonType;
    var DialogType = Library.DialogType;
    var ValueState = CoreLibrary.ValueState;
    return {
        Success: function(oController, Message){
            let i18n = I18n.getTranslations(oController);
            let oDialog = new Dialog({
                type: DialogType.Message,
                title: i18n.getText("D_Msg_Success"),
                state: ValueState.Success,
                content: new Text({ text: Message }),
                afterClose: function(oEvent){
                    let dialog = oEvent.getSource();
                    dialog.destroy();
                }
            });
            oDialog.open();
        },

        Warning: function(oController, Message){
            let i18n = I18n.getTranslations(oController);
            return new Promise((resolve) => {
                let oDialog = new Dialog({
                    type: DialogType.Message,
                    title: i18n.getText("D_Msg_Warning"),
                    state: ValueState.Warning,
                    content: new Text({ text: Message }),
                    beginButton: new Button({
                        type: ButtonType.Emphasized,
                        text: "OK",
                        press: function () {
                            oDialog.close();
                            resolve(true);
                        }
                    }),
                    endButton: new Button({
                        text: i18n.getText("D_Msg_Warning_Cancel"),
                        press: function () {
                            oDialog.close();
                            resolve(false);
                        }
                    }),
                    afterClose: function (oEvent) {
                        oEvent.getSource().destroy();
                    }
                });

                oDialog.open();
            });
        },

        Error: function(oController, Message){
            let oDialog = new Dialog({
                type: DialogType.Message,
                title: "Error",
                state: ValueState.Error,
                content: new Text({ text: Message }),
                beginButton: new Button({
                    type: ButtonType.Emphasized,
                    text: "OK",
                    press: function () {
                        oDialog.close();
                    }
                }),
                afterClose: function(oEvent){
                    let dialog = oEvent.getSource();
                    dialog.destroy();
                }
            });
            oDialog.open();
        }
    };
});