package com.ctrl.backend.proceduralstage;

import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.ctrl.backend.casetype.CaseNature;
import com.ctrl.backend.casetype.CaseType;
import com.ctrl.backend.casetype.CaseTypeRepository;

/**
 * Siembra las etapas procesales de cada tipo de caso, según el trámite judicial que corresponde
 * a la naturaleza del prestador demandado/defendido:
 * <ul>
 *   <li>PRIVADA: proceso verbal de responsabilidad civil (Código General del Proceso,
 *   Ley 1564 de 2012), precedido de conciliación extrajudicial (Ley 640 de 2001).</li>
 *   <li>PUBLICA: medio de control de reparación directa ante la jurisdicción
 *   contencioso-administrativa (Ley 1437 de 2011, CPACA), precedido de conciliación
 *   extrajudicial obligatoria ante la Procuraduría (Decreto 1716 de 2009).</li>
 * </ul>
 * El plazo de cada etapa es el término que la norma le fija; donde la ley no fija un término
 * (investigación propia, redacción, audiencias cuya fecha fija el juez) el plazo queda nulo y
 * solo se deja la estimación de horas de trabajo del abogado.
 */
@Component
@Order(4)
public class ProceduralStageSeeder implements CommandLineRunner {

    private final ProceduralStageRepository proceduralStageRepository;
    private final CaseTypeRepository caseTypeRepository;

    public ProceduralStageSeeder(ProceduralStageRepository proceduralStageRepository, CaseTypeRepository caseTypeRepository) {
        this.proceduralStageRepository = proceduralStageRepository;
        this.caseTypeRepository = caseTypeRepository;
    }

    @Override
    public void run(String... args) {
        if (proceduralStageRepository.count() > 0) {
            return;
        }

        List<ProceduralStage> stages = new ArrayList<>();

        for (CaseType caseType : caseTypeRepository.findAll()) {
            List<StageTemplate> templates =
                    caseType.getNature() == CaseNature.PUBLICA ? PUBLICA_STAGES : PRIVADA_STAGES;

            for (StageTemplate template : templates) {
                stages.add(newStage(caseType, template));
            }
        }

        proceduralStageRepository.saveAll(stages);
    }

    private ProceduralStage newStage(CaseType caseType, StageTemplate template) {
        ProceduralStage stage = new ProceduralStage();
        stage.setCaseType(caseType);
        stage.setName(template.name());
        stage.setSequenceOrder(template.sequenceOrder());
        stage.setDueBusinessDays(template.dueBusinessDays());
        stage.setEstimatedHours(template.estimatedHours());
        return stage;
    }

    private record StageTemplate(String name, int sequenceOrder, Integer dueBusinessDays, int estimatedHours) {
    }

    /** Proceso verbal de responsabilidad civil contra prestadores privados (CGP). */
    private static final List<StageTemplate> PRIVADA_STAGES = List.of(
            new StageTemplate("Recopilación de historia clínica y prueba documental", 1, null, 20),
            new StageTemplate("Dictamen pericial médico-legal", 2, null, 25),
            new StageTemplate(
                    "Conciliación extrajudicial como requisito de procedibilidad (art. 35, Ley 640 de 2001)", 3, 60, 10),
            new StageTemplate("Elaboración y presentación de la demanda (art. 82, CGP)", 4, null, 30),
            new StageTemplate("Subsanación de la demanda, si es inadmitida (art. 90, CGP)", 5, 5, 6),
            new StageTemplate("Notificación y traslado de la demanda al demandado (art. 91, CGP)", 6, null, 4),
            new StageTemplate("Contestación de la demanda (art. 369, CGP)", 7, 20, 25),
            new StageTemplate("Traslado de las excepciones de mérito (art. 370, CGP)", 8, 10, 12),
            new StageTemplate(
                    "Audiencia inicial: conciliación, saneamiento, fijación del litigio y decreto de pruebas (art. 372, CGP)",
                    9, null, 15),
            new StageTemplate(
                    "Audiencia de instrucción y juzgamiento: práctica de pruebas, alegatos y sentencia (art. 373, CGP)",
                    10, null, 40),
            new StageTemplate("Interposición y sustentación del recurso de apelación (art. 322, CGP)", 11, 3, 20),
            new StageTemplate("Trámite de segunda instancia ante el Tribunal Superior", 12, null, 30),
            new StageTemplate("Cumplimiento voluntario de la sentencia o inicio de su ejecución (art. 306, CGP)", 13, 5, 8));

    /** Medio de control de reparación directa contra entidades públicas (CPACA). */
    private static final List<StageTemplate> PUBLICA_STAGES = List.of(
            new StageTemplate(
                    "Verificación de caducidad del medio de control (2 años desde el hecho dañoso, art. 164, CPACA)",
                    1, null, 5),
            new StageTemplate("Recopilación de historia clínica y prueba documental", 2, null, 20),
            new StageTemplate("Dictamen pericial médico-legal", 3, null, 25),
            new StageTemplate(
                    "Conciliación extrajudicial obligatoria ante la Procuraduría (Decreto 1716 de 2009)", 4, 60, 10),
            new StageTemplate("Elaboración y presentación de la demanda de reparación directa (art. 161, CPACA)", 5, null, 30),
            new StageTemplate(
                    "Admisión y notificación de la demanda a la entidad y al Ministerio Público (art. 171, CPACA)",
                    6, null, 4),
            new StageTemplate("Contestación de la demanda (art. 172, CPACA)", 7, 30, 25),
            new StageTemplate("Traslado de las excepciones de mérito (art. 175, CPACA)", 8, 10, 12),
            new StageTemplate("Audiencia inicial (art. 180, CPACA)", 9, null, 15),
            new StageTemplate("Audiencia de pruebas (art. 181, CPACA)", 10, null, 30),
            new StageTemplate("Audiencia de alegaciones de conclusión y sentencia (art. 182, CPACA)", 11, null, 30),
            new StageTemplate("Interposición y sustentación del recurso de apelación (art. 247, CPACA)", 12, 10, 20),
            new StageTemplate(
                    "Trámite de segunda instancia ante el Tribunal Administrativo o el Consejo de Estado", 13, null, 30),
            new StageTemplate("Pago de la condena por la entidad pública (10 meses de ejecutoria, art. 192, CPACA)",
                    14, 210, 8));
}
