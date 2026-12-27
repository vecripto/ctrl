package com.ctrl.backend.casetype;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class CaseTypeSeeder implements CommandLineRunner {

    private final CaseTypeRepository caseTypeRepository;

    public CaseTypeSeeder(CaseTypeRepository caseTypeRepository) {
        this.caseTypeRepository = caseTypeRepository;
    }

    @Override
    public void run(String... args) {
        if (caseTypeRepository.count() > 0) {
            return;
        }

        caseTypeRepository.saveAll(List.of(
                newCaseType("NEGLIGENCIA_GENERAL", "Negligencia médica general"),
                newCaseType("ERROR_DIAGNOSTICO", "Error o retraso en el diagnóstico"),
                newCaseType("MALA_PRAXIS_QUIRURGICA", "Mala praxis quirúrgica"),
                newCaseType("ERROR_MEDICACION", "Error de medicación o dosificación"),
                newCaseType("NEGLIGENCIA_OBSTETRICA", "Negligencia obstétrica o daño perinatal"),
                newCaseType("ERROR_ANESTESIA", "Error anestésico"),
                newCaseType("INFECCION_NOSOCOMIAL", "Infección intrahospitalaria"),
                newCaseType("FALTA_CONSENTIMIENTO", "Falta de consentimiento informado"),
                newCaseType("ABANDONO_PACIENTE", "Abandono o falta de seguimiento del paciente"),
                newCaseType("PERDIDA_MOVILIDAD", "Pérdida de movilidad o función corporal"),
                newCaseType("PERDIDA_MIEMBRO", "Pérdida de un miembro o parte del cuerpo"),
                newCaseType("MUERTE_PACIENTE", "Muerte del paciente por responsabilidad médica"),
                newCaseType("TRATAMIENTO_INNECESARIO", "Tratamiento o cirugía innecesaria"),
                newCaseType("DISPOSITIVO_DEFECTUOSO", "Daño por dispositivo o producto médico defectuoso"),
                newCaseType("NEGLIGENCIA_ENFERMERIA", "Negligencia en cuidados de enfermería"),
                newCaseType("ERROR_TRANSFUSION", "Error en transfusión sanguínea"),
                newCaseType("NEGLIGENCIA_PSIQUIATRICA", "Negligencia psiquiátrica"),
                newCaseType("NEGLIGENCIA_ODONTOLOGICA", "Negligencia odontológica"),
                newCaseType("VIOLACION_HISTORIA_CLINICA", "Violación de historia clínica o confidencialidad"),
                newCaseType("NEGLIGENCIA_URGENCIAS", "Negligencia en atención de urgencias"),
                newCaseType("NEGLIGENCIA_NEONATAL", "Negligencia neonatal"),
                newCaseType("ERROR_RADIOLOGICO", "Error en diagnóstico por imágenes"),
                newCaseType("ERROR_LABORATORIO", "Error en resultados de laboratorio"),
                newCaseType("MALA_PRAXIS_ESTETICA", "Mala praxis en cirugía estética"),
                newCaseType("RESPONSABILIDAD_HOSPITALARIA", "Responsabilidad institucional u hospitalaria"),
                newCaseType("DEFENSA_PROFESIONAL_SALUD", "Defensa de profesional de la salud"),
                newCaseType("OTRO", "Otro")));
    }

    private CaseType newCaseType(String code, String name) {
        CaseType caseType = new CaseType();
        caseType.setCode(code);
        caseType.setName(name);
        return caseType;
    }
}
