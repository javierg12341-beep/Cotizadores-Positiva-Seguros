/**
 * @resumen
 * Este script refactoriza un formulario de cotización de seguro de viajero procedural a una estructura Orientada a Objetos.
 * Separa las responsabilidades en clases distintas para gestionar modales, viajeros, pasos del formulario, validación y lógica de cotización.
 *
 * @autor Gemini
 * @version 2.4-es
 */

// #region FUNCIONES DE UTILIDAD
/**
 * Una función de utilidad para formatear una cadena de fecha (YYYY-MM-DD) a DD/MM/YYYY.
 * @param {string} dateString - La cadena de fecha en formato YYYY-MM-DD.
 * @returns {string} La cadena de fecha formateada.
 */
function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString + "T00:00:00");
  const day = ("0" + date.getDate()).slice(-2);
  const month = ("0" + (date.getMonth() + 1)).slice(-2);
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}
// #endregion

// #region DEFINICIÓN DE CLASES

/**
 * Gestiona todos los diálogos modales en la aplicación.
 * Maneja el mostrar, ocultar y los event listeners para cerrar los modales.
 */
class ModalManager {
  /**
   * Inicializa el ModalManager encontrando todos los elementos modales y sus botones de cierre.
   */
  constructor() {
    this.modals = {
      success: this._createModal("successModal", "closeModalSuccess"),
      error: this._createModal("errorModal", "closeModalerrorModal"),
      age: this._createModal("ageModal", "closeModalAgeAdults"),
      ageChildren: this._createModal("ageModalChildren", "closeModalAgeChildren"),
      sixMonths: this._createModal("modalSixMonths", "closeModalSixMonths"),
      errorCupon: this._createModal("errorCuponModal", "closeModalErrorCuponModal"),
      maxViajeros: this._createModal("MaxViajerosModal", "closeMaxViajerosModal"),
      emailValidation: this._createModal("emailValidatedError", "closeEmailValidatedError"),
      emailStructure: this._createModal("emailValidatedStructureError", "closeemailValidatedStructureError"),
      acceptTerms: this._createModal("AcceptTermsError", "closeAcceptTermsError"),
      dateDoc: this._createModal("DateDocModal", "closeDateDocModal"),
      toast: this._createModal("toast", "closeModaltToast"),
      ageRange: this._createModal("ageRangeModal", "closeAgeRangeModal"),
    };
    this._initializeCloseEvents();
  }

  /**
   * Método de fábrica para crear un objeto modal con su elemento del DOM y controles.
   * @param {string} modalId - El ID del elemento contenedor del modal.
   * @param {string} closeId - El ID del botón de cierre del modal.
   * @returns {object} Un objeto que contiene el elemento modal, sus controles y métodos para mostrar/ocultar.
   * @private
   */
  _createModal(modalId, closeId) {
    const element = document.getElementById(modalId);
    const closeButton = document.getElementById(closeId);
    if (!element) {
      console.error(`Elemento modal con ID "${modalId}" no encontrado.`);
      return null;
    }
    return {
      element,
      closeButton,
      show: () => (element.style.display = "flex"),
      hide: () => (element.style.display = "none"),
    };
  }

  /**
   * Agrega los event listeners de clic a todos los botones de cierre de los modales.
   * @private
   */
  _initializeCloseEvents() {
    for (const key in this.modals) {
      const modal = this.modals[key];
      if (modal && modal.closeButton) {
        modal.closeButton.addEventListener("click", () => modal.hide());
      }
    }
  }

  /**
   * Muestra un modal por su nombre registrado.
   * @param {string} modalName - El nombre del modal a mostrar.
   */
  show(modalName) {
    if (this.modals[modalName]) {
      this.modals[modalName].show();
    } else {
      console.error(`Modal "${modalName}" no está registrado.`);
    }
  }

  /**
   * Oculta un modal por su nombre registrado.
   * @param {string} modalName - El nombre del modal a ocultar.
   */
  hide(modalName) {
    if (this.modals[modalName]) {
      this.modals[modalName].hide();
    } else {
      console.error(`Modal "${modalName}" no está registrado.`);
    }
  }

  /**
   * Muestra la notificación toast y la oculta después de un tiempo.
   */
  showToast() {
    this.show("toast");
    setTimeout(() => this.hide("toast"), 4000);
  }
}

/**
 * Gestiona la navegación del formulario de varios pasos.
 */
class FormStepper {
  constructor() {
    this.DOMstrings = {
      stepsBtns: document.querySelectorAll(".multisteps-form__progress-btn"),
      stepsForm: document.querySelector(".multisteps-form__form"),
      stepFormPanels: document.querySelectorAll(".multisteps-form__panel"),
      stepPrevBtnClass: "js-btn-prev",
      stepNextBtnClass: "js-btn-next",
    };
    this.activePanelNum = 0;
  }

  /**
   * Configura todos los event listeners para el stepper.
   * @param {function} onNextStepCallback - Una función de callback para ser ejecutada al pasar al siguiente paso, usada para validación.
   */
  initialize(onNextStepCallback = () => true) {
    // Configurar eventos de clic para los botones del formulario
    this.DOMstrings.stepsForm.addEventListener("click", (e) => {
      const target = e.target;
      const isNext = target.classList.contains(this.DOMstrings.stepNextBtnClass);
      const isPrev = target.classList.contains(this.DOMstrings.stepPrevBtnClass);

      if (!isNext && !isPrev) {
        return;
      }

      // Ejecutar el callback de validación solo si se avanza
      if (isNext && !onNextStepCallback(this.activePanelNum)) {
        return; // Detener si la validación falla
      }

      this.activePanelNum = isNext ? this.activePanelNum + 1 : this.activePanelNum - 1;
      this.setActivePanel(this.activePanelNum);
      this.setActiveStep(this.activePanelNum);
    });

    // Establecer la altura del formulario al cargar y redimensionar la ventana
    window.addEventListener("load", () => this._setFormHeight(), false);
    window.addEventListener("resize", () => this._setFormHeight(), false);
  }

  /**
   * Establece la altura del formulario para que coincida con el panel activo actual.
   * @private
   */
  _setFormHeight() {
    const activePanel = this.DOMstrings.stepFormPanels[this.activePanelNum];
    if (activePanel) {
      this.DOMstrings.stepsForm.style.height = `${activePanel.offsetHeight}px`;
    }
  }

  /**
   * Activa un botón de paso y todos los pasos anteriores.
   * @param {number} activeStepNum - El índice del paso a activar.
   */
  setActiveStep(activeStepNum) {
    this.DOMstrings.stepsBtns.forEach((elem, index) => {
      elem.classList.toggle("js-active", index <= activeStepNum);
    });
  }

  /**
   * Muestra el panel de formulario correcto.
   * @param {number} activePanelNum - El índice del panel a mostrar.
   */
  setActivePanel(activePanelNum) {
    this.DOMstrings.stepFormPanels.forEach((elem, index) => {
      elem.classList.toggle("js-active", index === activePanelNum);
    });
    this._setFormHeight();
  }
}

/**
 * Maneja toda la lógica relacionada con la validación de formularios.
 */
class FormValidator {
  constructor(modalManager, travelerManager, quoteManager) {
    this.modalManager = modalManager;
    this.travelerManager = travelerManager;
    this.quoteManager = quoteManager;
  }

  /**
   * Valida el formulario de cotización inicial (paso 0).
   * @returns {boolean} Verdadero si el formulario es válido, de lo contrario falso.
   */
  validateStep0() {
    let isValid = true;
    if (!this._validateRequiredFields(".required")) {
      isValid = false;
    }
    if (this.travelerManager.getTotalTravelers() === 0) {
      document.getElementById("viajeros-input").classList.add("error-border");
      isValid = false;
    }
    if (!this._validateCheckbox("#accept", ".radioContainer")) {
      this.modalManager.show("acceptTerms");
      isValid = false;
    }
     if(!this.validateCoupon()){
      this.modalManager.show("errorCupon");
      isValid = false;
    }
    if (!isValid) {
      this.modalManager.showToast();
    }
    return isValid;
  }

  /**
   * Valida el formulario de información del viajero (paso 2).
   * @returns {boolean} Verdadero si el formulario es válido, de lo contrario falso.
   */
  validateStep2() {
    let isValid = true;
    
    // 1. Valida campos requeridos
    if (!this._validateRequiredFields(".required2")) {
        isValid = false;
    }

    // 2. Valida la edad desde la fecha de nacimiento
    if (!this._validateAgeFromBirthDate()) {
        this.modalManager.show("ageRange");
        isValid = false;
    }
    
    // 3. Valida el checkbox de terminos
    if (!this._validateCheckbox("#accept2", ".radioContainer2")) {
        this.modalManager.show("acceptTerms");
        isValid = false;
    }
    
    // 4. Valida los correos electronicos
    if (!this._validateAllEmails()) {
        this.modalManager.show("emailValidation");
        isValid = false;
    }

    // 5. Valida los telefonos
    if (!this._validatePhoneInputs()) {
        isValid = false;
    }

    // Si cualquier validación (excepto las que ya tienen su propio modal) falla, muestra el toast
    if (!isValid && !this.modalManager.modals.ageRange.element.style.display.includes("flex") && !this.modalManager.modals.acceptTerms.element.style.display.includes("flex") && !this.modalManager.modals.emailValidation.element.style.display.includes("flex")) {
        this.modalManager.showToast();
    }
    
    return isValid;
  }

  validateCoupon() {
    const couponInput = document.getElementById("codecupponID");
    const couponCode = couponInput.value.trim().toUpperCase();
    if (couponCode === "") return true; // No ingresar un cupón es válido

    return this.quoteManager.isValidCoupon(couponCode);
  }

  _validateRequiredFields(selector) {
    let isValid = true;
    document.querySelectorAll(selector).forEach(field => {
      const isFilled = field.type === 'checkbox' ? field.checked : field.value.trim() !== '';
      field.classList.toggle('error-border', !isFilled);
      if (!isFilled) isValid = false;
    });
    return isValid;
  }

  _validateCheckbox(selector, containerSelector) {
    const checkbox = document.querySelector(selector);
    const container = document.querySelector(containerSelector);
    const isValid = checkbox.checked;
    container.classList.toggle('error-border', !isValid);
    return isValid;
  }

  _validateAllEmails() {
    let allEmailsValid = true;
    const emailFields = document.querySelectorAll('input[type="email"].required2');

    emailFields.forEach(field => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value.trim())) {
            field.classList.add('error-border');
            allEmailsValid = false;
        } else {
            field.classList.remove('error-border');
        }
    });

    // Lógica específica para la coincidencia de correos de confirmación
    const emailConfirmPairs = document.querySelectorAll('[data-email-confirm]');
    emailConfirmPairs.forEach(confirmField => {
      const emailField = document.getElementById(confirmField.dataset.emailConfirm);
      if (emailField && confirmField.value !== emailField.value) {
        emailField.classList.add('error-border');
        confirmField.classList.add('error-border');
        const errorMsg = confirmField.nextElementSibling;
        if (errorMsg && errorMsg.classList.contains('error-message-viajeros')) {
            errorMsg.style.display = 'block';
        }
        allEmailsValid = false;
      } else if (emailField) {
        const errorMsg = confirmField.nextElementSibling;
        if (errorMsg && errorMsg.classList.contains('error-message-viajeros')) {
            errorMsg.style.display = 'none';
        }
      }
    });


    return allEmailsValid;
  }

  _validatePhoneInputs() {
    let isValid = true;
    document.querySelectorAll('input[type="tel"]').forEach(input => {
        const phone = input.value.replace(/\D/g, '');
        if (phone.length < 10) {
            input.classList.add('error-border');
            isValid = false;
        } else {
            input.classList.remove('error-border');
        }
    });
    return isValid;
  }
  
  /**
   * Valida la fecha de nacimiento para asegurar que la edad del viajero está entre 15 y 65 años.
   * @returns {boolean} Verdadero si todas las edades son válidas, de lo contrario falso.
   * @private
   */
  _validateAgeFromBirthDate() {
    let allAgesValid = true;
    const birthDateFields = document.querySelectorAll('input[type="date"][id$="DateBirthInput"].required2');

    birthDateFields.forEach(field => {
        const birthDateString = field.value;
        if (!birthDateString) {
            // Se asume que _validateRequiredFields ya marcó este campo como inválido.
            return;
        }

        const birthDate = new Date(birthDateString + "T00:00:00");
        if (isNaN(birthDate.getTime())) {
            field.classList.add('error-border');
            allAgesValid = false;
            return; // Fecha inválida
        }
        
        const today = new Date();
        // Evitar fechas de nacimiento futuras
        if (birthDate > today) {
            field.classList.add('error-border');
            allAgesValid = false;
            return;
        }

        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDifference = today.getMonth() - birthDate.getMonth();
        
        if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        if (age < 15 || age > 65) {
            field.classList.add('error-border');
            allAgesValid = false;
        } else {
            field.classList.remove('error-border');
        }
    });

    return allAgesValid;
  }
}

/**
 * Gestiona el recuento de viajeros y las entradas de edad.
 */
class TravelerManager {
    constructor(modalManager) {
        this.modalManager = modalManager;
        this.dom = {
            adultCount: document.getElementById('adultCount'),
            minorCount: document.getElementById('minorCount'),
            summary: document.getElementById('travelersSummary'),
            agesContainer: document.getElementById('agesContainer'),
            viajerosInput: document.getElementById('viajeros-input'),
            travelersOptions: document.getElementById('travelersOptions'),
            incrementButtons: document.querySelectorAll('.increment-btn'),
            decrementButtons: document.querySelectorAll('.decrement-btn'),
            clearButton: document.querySelector('.clean-btn-travelers'),
            applyButton: document.querySelector('.apply-btn-travelers'),
        };
    }

    initialize(onApplyCallback) {
        this.dom.incrementButtons.forEach(btn => btn.addEventListener('click', e => this._changeCount(e, 1)));
        this.dom.decrementButtons.forEach(btn => btn.addEventListener('click', e => this._changeCount(e, -1)));
        this.dom.clearButton.addEventListener('click', () => this.clear());
        this.dom.viajerosInput.addEventListener('click', () => this.toggleOptions());
        this.dom.applyButton.addEventListener('click', () => {
             if(this._validateAges()) {
                this.toggleOptions();
                onApplyCallback();
             }
        });

        document.addEventListener('click', (event) => {
            const isClickInside = document.getElementById('viajerosSelect').contains(event.target);
            if (!isClickInside) {
                this.dom.travelersOptions.style.display = 'none';
            }
        });
    }

    _changeCount(event, delta) {
        const counterId = event.target.getAttribute('data-counter');
        const counterEl = document.getElementById(counterId);
        let count = parseInt(counterEl.textContent, 10) + delta;
        if (count >= 0) {
            counterEl.textContent = count;
        }
        this.update();
    }

    update() {
        this._updateSummary();
        this._updateAgesUI();
        this._checkMaxTravelers();
    }

    _updateSummary() {
        const total = this.getTotalTravelers();
        this.dom.summary.textContent = total > 0 ? `${total} personas` : 'Seleccione';
    }

    _updateAgesUI() {
        this.dom.agesContainer.innerHTML = '';
        const total = this.getTotalTravelers();
        if (total === 0) return;

        const title = document.createElement('label');
        title.textContent = 'Edades de los viajeros:';
        this.dom.agesContainer.appendChild(title);

        const rowContainer = document.createElement('div');
        rowContainer.className = 'rowContainerInput';
        this.dom.agesContainer.appendChild(rowContainer);

        for (let i = 1; i <= total; i++) {
            const isAdult = i <= this.getAdultCount();
            rowContainer.appendChild(this._createAgeInput(i, isAdult));
        }
    }

    _createAgeInput(travelerNumber, isAdult) {
        const ageContainer = document.createElement('div');
        ageContainer.className = 'ageDivInput';

        const label = document.createElement('label');
        label.innerHTML = `<span> Viajero ${travelerNumber} </span>`;
        ageContainer.appendChild(label);

        const input = document.createElement('input');
        input.type = 'number';
        input.min = isAdult ? '18' : '0'; // Restricciones ajustadas
        input.max = isAdult ? '65' : '17';
        input.placeholder = isAdult ? '18-65' : '0-17';
        input.className = isAdult ? 'age-input age-adults' : 'age-input age-children';
        ageContainer.appendChild(input);

        return ageContainer;
    }

    _validateAges() {
        let isValid = true;
        document.querySelectorAll('.age-input').forEach(input => {
            const age = parseInt(input.value, 10);
            const min = parseInt(input.min, 10);
            const max = parseInt(input.max, 10);
            if (isNaN(age) || age < min || age > max) {
                isValid = false;
                input.classList.add('error-border');
                const modalToShow = input.classList.contains('age-adults') ? 'age' : 'ageChildren';
                this.modalManager.show(modalToShow);
            } else {
                input.classList.remove('error-border');
            }
        });
        return isValid;
    }

    _checkMaxTravelers() {
        if (this.getTotalTravelers() > 10) {
            this.modalManager.show('maxViajeros');
            this.clear();
        }
    }

    clear() {
        this.dom.adultCount.textContent = '0';
        this.dom.minorCount.textContent = '0';
        this.update();
    }

    toggleOptions() {
        this.dom.travelersOptions.style.display = this.dom.travelersOptions.style.display === 'block' ? 'none' : 'block';
    }

    getAdultCount() { return parseInt(this.dom.adultCount.textContent, 10) || 0; }
    getMinorCount() { return parseInt(this.dom.minorCount.textContent, 10) || 0; }
    getTotalTravelers() { return this.getAdultCount() + this.getMinorCount(); }
}


/**
 * Maneja la lógica de cotización, actualizaciones del carrito y generación de formularios de viajero.
 */
class QuoteManager {
  constructor() {
    this.validCoupons = [
      { code: "DESCUENTO10", discount: 10 },
      { code: "DESCUENTO20", discount: 20 },
      { code: "PRUEBA30", discount: 30 },
      { code: "PROMO50", discount: 50 },
    ];
    this.dom = {
      cart: document.querySelector(".min-cart"),
      totalSummary: document.querySelector(".TotalSumary"),
      formContainer: document.getElementById("formContainer"),
      voucherContainer: document.getElementById('formContainerVoucher'),
      headerIda: document.getElementById('headerIda'),
      headerVuelta: document.getElementById('headerVuelta'),
      showcodeReference: document.getElementById('showcodeReference'),
    };
  }

  /**
   * Actualiza la visualización del carrito de compras y el resumen con los detalles de la cotización actual.
   */
  updateCartInfo(travelerManager) {
    const adultCount = travelerManager.getAdultCount();
    const minorCount = travelerManager.getMinorCount();
    const selectedPlan = document.querySelector('input[name="TipoPlan"]:checked');

    if (!selectedPlan) return;

    const planCost = parseFloat(selectedPlan.value) || 0;
    const subtotal = (adultCount + minorCount) * planCost;

    const couponInput = document.getElementById("codecupponID");
    const couponCode = couponInput.value.trim().toUpperCase();
    const coupon = this.validCoupons.find(c => c.code === couponCode);
    const discountPercentage = coupon ? coupon.discount : 0;
    const discountAmount = (subtotal * discountPercentage) / 100;
    const finalCost = subtotal - discountAmount;

    this._renderCart(subtotal, discountAmount, finalCost, adultCount, minorCount, discountPercentage);
    this._renderSummary(finalCost, selectedPlan.id);
    this._updateHeaders();
  }

  _renderCart(subtotal, discountAmount, finalCost, adultCount, minorCount, discountPercentage) {
    let cartHTML = `<table style="margin-top: 15px">`;
    if (adultCount > 0) {
        cartHTML += `<tr><th>Plan x ${adultCount} adulto(s)</th><th>COP ${ (adultCount * parseFloat(document.querySelector('input[name="TipoPlan"]:checked').value)).toLocaleString('es-CO') }</th></tr>`;
    }
    if (minorCount > 0) {
        cartHTML += `<tr><th>Plan x ${minorCount} menor(es)</th><th>COP ${ (minorCount * parseFloat(document.querySelector('input[name="TipoPlan"]:checked').value)).toLocaleString('es-CO') }</th></tr>`;
    }
    cartHTML += `
      <tr><td>Subtotal</td><td>COP ${subtotal.toLocaleString('es-CO')}</td></tr>
      ${discountAmount > 0 ? `<tr><td>Descuento ${discountPercentage}%</td><td>-COP ${discountAmount.toLocaleString('es-CO')}</td></tr>` : ''}
      <tr><td><b>TOTAL</b></td><td><b>COP ${finalCost.toLocaleString('es-CO')}</b></td></tr>
    </table>`;

    this.dom.cart.innerHTML = cartHTML;
  }

  _renderSummary(finalCost, planId) {
    const dateStart = document.getElementById('dateStart').value;
    const dateEnd = document.getElementById('dateEnd').value;
    const planName = planId === 'planPlus' ? 'Plan Plus' : 'Plan Pro';

    this.dom.totalSummary.innerHTML = `
        <div class="form-row-border-viajeros">
            <h3>Resumen de <span style="color: #ff7500">compra</span></h3>
            <ul>
                <li>La vigencia para su seguro de viaje va desde el ${formatDate(dateStart)} al ${formatDate(dateEnd)}.</li>
                <li>El tipo de plan que usted ha seleccionado es: ${planName}.</li>
                <li>El valor a pagar por su compra es de COP ${finalCost.toLocaleString('es-CO')}.</li>
            </ul>
        </div>
        ${this.dom.cart.parentElement.outerHTML}
    `;
  }

  _updateHeaders() {
    const origen = document.getElementById('origenID').value;
    const destino = document.getElementById('destinoID').value;
    this.dom.headerIda.innerHTML = `<h4 style="color: #FF6B00">IDA</h4><span> ${origen} - ${destino}</span>`;
    this.dom.headerVuelta.innerHTML = `<h4 style="color: #173748;">VUELTA</h4><span>${destino} - ${origen}</span>`;
  }

  /**
   * Genera formularios de viajero basados en las cantidades.
   */
  generateTravelerForms(travelerManager) {
    this.dom.formContainer.innerHTML = '';
    this.dom.voucherContainer.innerHTML = '';
    const adultCount = travelerManager.getAdultCount();
    const minorCount = travelerManager.getMinorCount();
    let travelerNumber = 1;

    for (let i = 1; i <= adultCount; i++) {
        this.dom.formContainer.appendChild(this._createForm('adult', travelerNumber, i === 1));
        travelerNumber++;
    }

    if (minorCount > 0 && adultCount === 0) {
        this.dom.formContainer.appendChild(this._createForm('responsible', 0, true));
    }

    for (let i = 1; i <= minorCount; i++) {
        this.dom.formContainer.appendChild(this._createForm('minor', travelerNumber, false));
        travelerNumber++;
    }

    if (adultCount > 0 || minorCount > 0) {
        this.dom.voucherContainer.innerHTML = this._createVoucherForm(adultCount > 0, adultCount);
        this._attachVoucherListener();
    }
  }
  
  _attachVoucherListener() {
    const nameVoucherSelect = document.getElementById('nameVoucherInput');
    if (!nameVoucherSelect) return;

    nameVoucherSelect.addEventListener('change', () => {
        const selectedValue = nameVoucherSelect.value;
        const voucherEmailInput = document.getElementById('voucherEmailInput');
        const voucherConfirmEmailInput = document.getElementById('voucherConfirmEmailInput');
        const voucherNumberInput = document.getElementById('voucherNumberInput');

        if (!selectedValue) {
            voucherEmailInput.value = '';
            voucherConfirmEmailInput.value = '';
            voucherNumberInput.value = '';
            return;
        }
        
        let sourceEmailId, sourcePhoneId;

        if (selectedValue === 'No-Viajero') {
            sourceEmailId = 'ResponsableMenoremailInput';
            sourcePhoneId = 'ResponsableMenornumberInput';
        } else {
            const travelerNumber = selectedValue.replace('Viajero ', '');
            sourceEmailId = `${travelerNumber}emailInput`;
            sourcePhoneId = `${travelerNumber}numberInput`;
        }
        
        const sourceEmailInput = document.getElementById(sourceEmailId);
        const sourcePhoneInput = document.getElementById(sourcePhoneId);

        if (sourceEmailInput) {
            voucherEmailInput.value = sourceEmailInput.value;
            voucherConfirmEmailInput.value = sourceEmailInput.value;
        } else {
            voucherEmailInput.value = '';
            voucherConfirmEmailInput.value = '';
        }

        if (sourcePhoneInput) {
            voucherNumberInput.value = sourcePhoneInput.value;
        } else {
            voucherNumberInput.value = '';
        }
    });
  }

  _createForm(type, number, isPrincipal) {
    const formDiv = document.createElement('div');
    const isAdult = type === 'adult' || type === 'responsible';
    let title, subtitle, idPrefix, namePrefix, idSuffix;

    switch(type) {
        case 'adult':
            title = `Viajero ${number} ${isPrincipal ? '<span style="color: #ff7500;">principal</span>' : ''}`;
            subtitle = 'Mayor de edad';
            idPrefix = `${number}`;
            namePrefix = `user_`;
            idSuffix = '';
            break;
        case 'minor':
            title = `Viajero ${number}`;
            subtitle = 'Menor de edad';
            idPrefix = `${number}`;
            namePrefix = `user_`;
            idSuffix = 'Menor';
            break;
        case 'responsible':
            title = 'No viajero <span style="color: #ff7500;">mayor de edad</span>';
            subtitle = 'Mayor de edad';
            idPrefix = 'ResponsableMenor';
            namePrefix = `user_`;
            idSuffix = '';
            break;
    }
    
    formDiv.className = `acordeon__item form-${type}`;
    formDiv.innerHTML = `
        <input type="radio" name="acordeon" class="acordeon-input" id="${type}${number}" ${isPrincipal ? "checked" : ""}>
        <label for="${type}${number}" class="acordeon__titulo flex">
            <img src="https://webserver-portalsegurospositiva-uat.lfr.cloud/documents/2978451/4402997/person.svg" alt="" style="margin-right: 10px; width: 15px;">
            <div>
                <h3 style="margin: 0;">${title}</h3>
                <p style="margin: 0; color: #7E7F80;">${subtitle}</p>
            </div>
        </label>
        <div class="acordeon__contenido">
            <div class="form-grid">
                <div class="form-row-formViajeros">
                    <label>Tipo de documento *</label>
                    <select name="tipoDoc" id="${idPrefix}${idSuffix}documentoID" class="selectcontainer small-input required2" placeholder="Seleccione">
                        <option value="CC">Nacional</option>
                        <option value="CE">Extranjera</option>
                    </select>
                </div>
                <div class="form-row-formViajeros">
                    <label>Numero de documento *</label>
                    <input type="number" class="selectcontainer small-input required2">
                </div>
            </div>
            <div class="input-date" style="margin-top: 10px;">
                <label>Fecha de ${type === 'minor' ? 'vencimiento' : 'expedición'} del documento *</label>
                <input type="date" class="selectcontainer small-input required2" id="${idPrefix}${idSuffix}expDoc" />
            </div>
            <div class="form-grid">
                <div class="form-row-formViajeros">
                    <label>Nombre *</label>
                    <input type="text" id="${idPrefix}${idSuffix}nameInput" name="${namePrefix}name" placeholder="Ingrese" class="required2" />
                </div>
                <div class="form-row-formViajeros">
                    <label>Apellidos *</label>
                    <input type="text" id="${idPrefix}${idSuffix}lastNameInput" name="${namePrefix}last_name" placeholder="Ingrese" class="required2" />
                </div>
            </div>
            <div class="form-grid">
                <div class="form-row-formViajeros">
                    <label>Fecha de nacimiento *</label>
                    <input type="date" id="${idPrefix}${idSuffix}DateBirthInput" name="${namePrefix}birth" placeholder="Ingrese" class="required2" />
                </div>
                <div class="form-row-formViajeros">
                    <label>Género *</label>
                    <select name="${namePrefix}gender" id="${idPrefix}${idSuffix}GenderInput" class="selectcontainer small-input required2" placeholder="Seleccione">
                        <option value="Hombre">Hombre</option>
                        <option value="Mujer">Mujer</option>
                    </select>
                </div>
            </div>
            <div class="form-grid">
                <div class="form-row-formViajeros">
                    <label>Correo electrónico *</label>
                    <input type="email" id="${idPrefix}${idSuffix}emailInput" name="email" placeholder="Ingrese" class="required2" />
                </div>
                <div class="form-row-formViajeros">
                    <label>Confirma tu correo electrónico *</label>
                    <input type="email" data-email-confirm="${idPrefix}${idSuffix}emailInput" id="${idPrefix}${idSuffix}confirmEmailInput" name="emailConfirm" placeholder="Ingrese" class="required2" />
                    <p class="error-message-viajeros" style="display:none;">los correos no coinciden</p>
                </div>
            </div>
            <div class="form-row-formViajeros">
                <label>Celular *</label>
                <input type="tel" id="${idPrefix}${idSuffix}numberInput" name="${namePrefix}phone" placeholder="Celular" pattern="[0-9]{10,15}" title="Ingrese un número válido de 10 a 15 dígitos" maxlength="15" class="required2" />
            </div>
        </div>
    `;
    return formDiv;
  }
    
  _createVoucherForm(hasAdults, adultCount) {
    let optionsHTML = '';
    if (hasAdults) {
        for (let i = 1; i <= adultCount; i++) {
            optionsHTML += `<option value="Viajero ${i}">Viajero ${i}</option>`;
        }
    } else {
        optionsHTML = `<option value="No-Viajero">No viajero mayor de edad</option>`;
    }

    return `
        <div class="flex">
            <img src="https://webserver-portalsegurospositiva-uat.lfr.cloud/documents/2978451/4402997/billete-de-avion.svg/f3f155f1-2983-e8f1-2c01-14e34f22cb7c?t=1732808722772" alt="" style="margin-right: 10px" />
            <div>
                <h3 class="multisteps-form__title">Información del <span style="color: #ff7500">voucher</span></h3>
            </div>
        </div>
        <div class="form-row-formViajeros">
            <label>¿Quién recibe el voucher? *</label>
            <select name="nameVoucher" id="nameVoucherInput" class="selectcontainer small-input required2">
                <option value="" hidden selected>Seleccione</option>
                ${optionsHTML}
            </select>
        </div>
        <div class="form-grid">
            <div class="form-row-formViajeros">
                <label>Correo electrónico *</label>
                <input type="email" id="voucherEmailInput" name="emailVoucher" placeholder="Ingrese" class="required2" />
            </div>
            <div class="form-row-formViajeros">
                <label>Confirma tu correo electrónico *</label>
                <input type="email" id="voucherConfirmEmailInput" data-email-confirm="voucherEmailInput" name="emailVoucher2" placeholder="Ingrese" class="required2" />
                <p class="error-message-viajeros" style="display:none;">los correos no coinciden</p>
            </div>
        </div>
        <div class="form-row-formViajeros">
            <label>Celular *</label>
            <input type="tel" id="voucherNumberInput" name="user_phone" placeholder="Celular" class="required2" maxlength="15" pattern="[0-9]{10,15}" title="Ingrese un número válido de 10 a 15 dígitos" />
        </div>
    `;
  }

  isValidCoupon(couponCode) {
    return this.validCoupons.some(c => c.code === couponCode.toUpperCase());
  }
}

// #endregion

// #region CLASE PRINCIPAL DE LA APLICACIÓN

/**
 * La clase principal de la aplicación.
 * Inicializa y orquesta todas las demás clases de gestión.
 */
class TravelerQuoteApp {
  constructor() {
    this.modalManager = new ModalManager();
    this.travelerManager = new TravelerManager(this.modalManager);
    this.quoteManager = new QuoteManager();
    this.formValidator = new FormValidator(this.modalManager, this.travelerManager, this.quoteManager);
    this.formStepper = new FormStepper();
    this.initializeApp();
  }

  initializeApp() {
    this._setupInitialEventListeners();
    this.travelerManager.initialize(() => {
        this.quoteManager.updateCartInfo(this.travelerManager);
    });
    this.formStepper.initialize(step => this._handleStepChange(step));
  }

  _setupInitialEventListeners() {
    // Botón principal de cotización
    document.getElementById("submit-button-travelers").addEventListener("click", () => this._startQuote());

    // Selectores de fecha
    const dateStartInput = document.getElementById("dateStart");
    const dateEndInput = document.getElementById("dateEnd");
    const today = new Date().toISOString().split("T")[0];
    dateStartInput.min = today;
    dateEndInput.min = today;
    dateStartInput.addEventListener("change", () => this._calculateDays());
    dateEndInput.addEventListener("change", () => this._calculateDays());

    // Selectores de país
    this._setupCountrySelectors();

    // Detalles de selección de plan
    document.getElementById('cbox1').addEventListener('change', (e) => this._togglePlanDetails(e.target, 'detailsHidden', 'detailsNational', 'detailsInternational'));
    document.getElementById('cbox2').addEventListener('change', (e) => this._togglePlanDetails(e.target, 'detailsHidden2', 'detailsNational2', 'detailsInternational2'));
  }

  _startQuote() {
    if (this.formValidator.validateStep0()) {
      document.getElementById("defaultMessage").style.display = "none";
      document.getElementById("stepsContainer").style.display = "block";
      this.quoteManager.updateCartInfo(this.travelerManager);
      this.quoteManager.generateTravelerForms(this.travelerManager);
      this.formStepper.setActivePanel(0); // Asegurar que empezamos en el paso 1 visualmente
      this.formStepper.setActiveStep(0);
    }
  }

  _handleStepChange(currentStep) {
    if (currentStep === 1) { // Al salir del paso 2 (información de viajeros)
      return this.formValidator.validateStep2();
    }
    // Añadir validación para otros pasos si es necesario
    return true;
  }

  _calculateDays() {
      const dateStartInput = document.getElementById("dateStart");
      const dateEndInput = document.getElementById("dateEnd");
      const daysLabel = document.getElementById("daysLabel");

      const startDate = new Date(dateStartInput.value);
      const endDate = new Date(dateEndInput.value);

      if (dateEndInput.value && endDate < startDate) {
          daysLabel.textContent = `Fecha inválida *`;
          dateEndInput.classList.add('error-border');
          return;
      }
      dateEndInput.classList.remove('error-border');

      if (dateStartInput.value && dateEndInput.value) {
          const differenceInTime = endDate.getTime() - startDate.getTime();
          const differenceInDays = Math.ceil(differenceInTime / (1000 * 3600 * 24)) + 1; // Inclusivo
          daysLabel.textContent = `${differenceInDays} días *`;
          if (differenceInDays > 180) {
              this.modalManager.show("sixMonths");
              dateStartInput.value = '';
              dateEndInput.value = '';
              daysLabel.textContent = `0 días *`;
          }
      }
  }

  _setupCountrySelectors() {
    const mockupCountries = [
        { Pais: "Europa", CodigoPais: "Europa" },
        { Pais: "Norteamérica", CodigoPais: "Norteamerica" },
        { Pais: "Caribe", CodigoPais: "Caribe" },
        { Pais: "Sudamérica", CodigoPais: "Sudamerica" },
        { Pais: "África", CodigoPais: "africa" },
        { Pais: "Asia", CodigoPais: "Asia" },
        { Pais: "Oceanía", CodigoPais: "Oceania" },
        { Pais: "Nacional", CodigoPais: "Nacional" },
    ];
    const origenSelect = document.getElementById("origenID");
    const destinoSelect = document.getElementById("destinoID");

    mockupCountries.forEach(country => origenSelect.add(new Option(country.Pais, country.CodigoPais)));

    origenSelect.addEventListener("change", () => {
      destinoSelect.innerHTML = '<option value="" hidden selected>Seleccione</option>';
      if (origenSelect.value === "Nacional") {
        mockupCountries.forEach(country => destinoSelect.add(new Option(country.Pais, country.CodigoPais)));
      } else {
        destinoSelect.add(new Option("Nacional", "Nacional"));
      }
    });
  }

  _togglePlanDetails(checkbox, detailsId, nationalId, internationalId) {
      const detailsDiv = document.getElementById(detailsId);
      const selectDestino = document.getElementById("destinoID").value;
      
      const nationalTable = document.getElementById(nationalId);
      const internationalTable = document.getElementById(internationalId);

      if (checkbox.checked && selectDestino) {
          detailsDiv.style.display = 'block';
          if(selectDestino === 'Nacional') {
            nationalTable.style.display = 'table';
            internationalTable.style.display = 'none';
          } else {
            nationalTable.style.display = 'none';
            internationalTable.style.display = 'table';
          }
      } else {
          detailsDiv.style.display = 'none';
      }
  }

}

// #endregion

// --- INICIALIZACIÓN DE LA APLICACIÓN ---
document.addEventListener("DOMContentLoaded", () => {
  new TravelerQuoteApp();
});