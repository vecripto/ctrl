package com.ctrl.backend.casetype;

import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

/**
 * Siembra el catálogo de tipos de caso de responsabilidad médica. Cada categoría clínica se
 * siembra dos veces, una por cada naturaleza del prestador demandado/defendido (privada o
 * pública), porque esa naturaleza determina el trámite judicial aplicable (proceso verbal civil
 * vs. reparación directa contencioso-administrativa) aunque la categoría clínica sea la misma.
 */
@Component
@Order(3)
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

        List<CaseType> caseTypes = new ArrayList<>();
        for (CategoryTemplate category : CATEGORIES) {
            caseTypes.add(newCaseType(category.code() + "_PRIVADA", category.name(), CaseNature.PRIVADA));
            caseTypes.add(newCaseType(category.code() + "_PUBLICA", category.name(), CaseNature.PUBLICA));
        }

        caseTypeRepository.saveAll(caseTypes);
    }

    private CaseType newCaseType(String code, String name, CaseNature nature) {
        CaseType caseType = new CaseType();
        caseType.setCode(code);
        caseType.setName(name + " (" + natureLabel(nature) + ")");
        caseType.setNature(nature);
        return caseType;
    }

    private String natureLabel(CaseNature nature) {
        return nature == CaseNature.PRIVADA ? "Privada" : "Pública";
    }

    private record CategoryTemplate(String code, String name) {
    }

    private static final List<CategoryTemplate> CATEGORIES = List.of(
            new CategoryTemplate("NEGLIGENCIA_GENERAL", "Negligencia médica general"),
            new CategoryTemplate("ERROR_DIAGNOSTICO", "Error o retraso en el diagnóstico"),
            new CategoryTemplate("MALA_PRAXIS_QUIRURGICA", "Mala praxis quirúrgica"),
            new CategoryTemplate("ERROR_MEDICACION", "Error de medicación o dosificación"),
            new CategoryTemplate("NEGLIGENCIA_OBSTETRICA", "Negligencia obstétrica o daño perinatal"),
            new CategoryTemplate("ERROR_ANESTESIA", "Error anestésico"),
            new CategoryTemplate("INFECCION_NOSOCOMIAL", "Infección intrahospitalaria"),
            new CategoryTemplate("FALTA_CONSENTIMIENTO", "Falta de consentimiento informado"),
            new CategoryTemplate("ABANDONO_PACIENTE", "Abandono o falta de seguimiento del paciente"),
            new CategoryTemplate("PERDIDA_MOVILIDAD", "Pérdida de movilidad o función corporal"),
            new CategoryTemplate("PERDIDA_MIEMBRO", "Pérdida de un miembro o parte del cuerpo"),
            new CategoryTemplate("MUERTE_PACIENTE", "Muerte del paciente por responsabilidad médica"),
            new CategoryTemplate("TRATAMIENTO_INNECESARIO", "Tratamiento o cirugía innecesaria"),
            new CategoryTemplate("DISPOSITIVO_DEFECTUOSO", "Daño por dispositivo o producto médico defectuoso"),
            new CategoryTemplate("NEGLIGENCIA_ENFERMERIA", "Negligencia en cuidados de enfermería"),
            new CategoryTemplate("ERROR_TRANSFUSION", "Error en transfusión sanguínea"),
            new CategoryTemplate("NEGLIGENCIA_PSIQUIATRICA", "Negligencia psiquiátrica"),
            new CategoryTemplate("NEGLIGENCIA_ODONTOLOGICA", "Negligencia odontológica"),
            new CategoryTemplate("VIOLACION_HISTORIA_CLINICA", "Violación de historia clínica o confidencialidad"),
            new CategoryTemplate("NEGLIGENCIA_URGENCIAS", "Negligencia en atención de urgencias"),
            new CategoryTemplate("NEGLIGENCIA_NEONATAL", "Negligencia neonatal"),
            new CategoryTemplate("ERROR_RADIOLOGICO", "Error en diagnóstico por imágenes"),
            new CategoryTemplate("ERROR_LABORATORIO", "Error en resultados de laboratorio"),
            new CategoryTemplate("MALA_PRAXIS_ESTETICA", "Mala praxis en cirugía estética"),
            new CategoryTemplate("RESPONSABILIDAD_HOSPITALARIA", "Responsabilidad institucional u hospitalaria"),
            new CategoryTemplate("DEFENSA_PROFESIONAL_SALUD", "Defensa de profesional de la salud"),
            new CategoryTemplate("OTRO", "Otro"));
}
