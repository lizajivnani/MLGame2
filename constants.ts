import { GameSequence, Course, SequenceStep, CrosswordWord, CrosswordLevel, GameMode } from './types';

// --- QUESTION BANK (Lexicon) ---
export const QUESTION_BANK: Record<string, Record<string, {word: string, clue: string}[]>> = {
    "BIOS 201": {
        "Cell Basics": [
            { word: "MITOCHONDRIA", clue: "Site of cellular respiration and ATP production." },
            { word: "RIBOSOME", clue: "Site of protein synthesis." },
            { word: "NUCLEUS", clue: "Organelle containing genetic material." },
            { word: "LYSOSOME", clue: "Digests waste and cellular debris." },
            { word: "GOLGI", clue: "Modifies and packages proteins." },
            { word: "MEMBRANE", clue: "Phospholipid bilayer boundary." },
            { word: "CYTOSKELETON", clue: "Structural support network." },
            { word: "VACUOLE", clue: "Storage sac, large in plants." },
            { word: "CHLOROPLAST", clue: "Site of photosynthesis." },
            { word: "FLAGELLA", clue: "Whip-like tail for movement." },
            { word: "CILIA", clue: "Hair-like projections for movement." },
            { word: "PROKARYOTE", clue: "Cell lacking a nucleus." },
            { word: "EUKARYOTE", clue: "Cell with a nucleus." },
            { word: "ORGANELLE", clue: "Specialized cell structure." },
            { word: "CYTOPLASM", clue: "Jelly-like cell filler." },
            { word: "LIGAND", clue: "Signaling molecule." },
            { word: "RECEPTOR", clue: "Signal receiver protein." },
            { word: "OSMOSIS", clue: "Water diffusion." },
            { word: "DIFFUSION", clue: "Passive movement high to low." },
            { word: "HYPERTONIC", clue: "Causes cell shrinkage." },
            { word: "HYPOTONIC", clue: "Causes cell swelling." },
            { word: "ISOTONIC", clue: "Equal concentration." },
            { word: "ACTIVE", clue: "Transport requiring ATP." },
            { word: "PASSIVE", clue: "Transport without energy." },
            { word: "ENDOCYTOSIS", clue: "Engulfing material." },
            { word: "EXOCYTOSIS", clue: "Expelling material." },
            { word: "PHAGOCYTOSIS", clue: "Cellular eating." },
            { word: "PINOCYTOSIS", clue: "Cellular drinking." },
            { word: "APOPTOSIS", clue: "Programmed cell death." },
            { word: "NECROSIS", clue: "Uncontrolled cell death." }
        ],
        "Physiology": [
            { word: "HEART", clue: "Pumps blood." },
            { word: "ARTERY", clue: "Vessel away from heart." },
            { word: "VEIN", clue: "Vessel toward heart." },
            { word: "CAPILLARY", clue: "Site of exchange." },
            { word: "AORTA", clue: "Largest artery." },
            { word: "VENTRICLE", clue: "Lower heart chamber." },
            { word: "ATRIUM", clue: "Upper heart chamber." },
            { word: "VALVE", clue: "Prevents backflow." },
            { word: "SYSTOLE", clue: "Contraction phase." },
            { word: "DIASTOLE", clue: "Relaxation phase." },
            { word: "PLASMA", clue: "Liquid part of blood." },
            { word: "PLATELET", clue: "Clotting cell fragment." },
            { word: "NEPHRON", clue: "Kidney functional unit." },
            { word: "URETER", clue: "Tube to bladder." },
            { word: "BLADDER", clue: "Urine storage." },
            { word: "ALVEOLI", clue: "Air sacs in lungs." },
            { word: "TRACHEA", clue: "Windpipe." },
            { word: "BRONCHI", clue: "Lung branches." },
            { word: "DIAPHRAGM", clue: "Breathing muscle." },
            { word: "STOMACH", clue: "Acidic digestion organ." },
            { word: "LIVER", clue: "Bile producer." },
            { word: "PANCREAS", clue: "Insulin producer." },
            { word: "INSULIN", clue: "Lowers blood sugar." },
            { word: "GLUCAGON", clue: "Raises blood sugar." },
            { word: "PEPSIN", clue: "Stomach enzyme." },
            { word: "BILE", clue: "Fat emulsifier." },
            { word: "VILLI", clue: "Absorption fingers." },
            { word: "XYLEM", clue: "Plant water tissue." },
            { word: "PHLOEM", clue: "Plant sugar tissue." },
            { word: "STOMATA", clue: "Leaf pores." }
        ],
        "Neuroscience": [
            { word: "NEURON", clue: "Nerve cell." },
            { word: "AXON", clue: "Signal output." },
            { word: "DENDRITE", clue: "Signal input." },
            { word: "SYNAPSE", clue: "Gap between neurons." },
            { word: "MYELIN", clue: "Axon insulation." },
            { word: "ACTION", clue: "Potential type." },
            { word: "RESTING", clue: "Potential at -70mV." },
            { word: "THRESHOLD", clue: "Voltage to fire (-55mV)." },
            { word: "SODIUM", clue: "Ion entering during spike." },
            { word: "POTASSIUM", clue: "Ion leaving after spike." },
            { word: "CALCIUM", clue: "Triggers vesicle release." },
            { word: "VESICLE", clue: "Neurotransmitter sac." },
            { word: "DOPAMINE", clue: "Reward chemical." },
            { word: "SEROTONIN", clue: "Mood regulator." },
            { word: "GABA", clue: "Inhibitory signal." },
            { word: "GLUTAMATE", clue: "Excitatory signal." },
            { word: "CEREBRUM", clue: "Higher brain function." },
            { word: "CEREBELLUM", clue: "Coordination center." },
            { word: "BRAINSTEM", clue: "Vital functions." },
            { word: "LOBE", clue: "Brain section." },
            { word: "FRONTAL", clue: "Decision making lobe." },
            { word: "OCCIPITAL", clue: "Vision lobe." },
            { word: "TEMPORAL", clue: "Hearing lobe." },
            { word: "PARIETAL", clue: "Sensation lobe." },
            { word: "REFLEX", clue: "Involuntary response." },
            { word: "MOTOR", clue: "Movement neuron." },
            { word: "SENSORY", clue: "Input neuron." },
            { word: "GLIA", clue: "Support cells." },
            { word: "SCHWANN", clue: "PNS myelin cell." },
            { word: "NODE", clue: "Gap in myelin." }
        ],
        "Metabolism": [
            { word: "ATP", clue: "Energy currency." },
            { word: "ENZYME", clue: "Catalyst." },
            { word: "SUBSTRATE", clue: "Reactant." },
            { word: "PRODUCT", clue: "Result." },
            { word: "ACTIVE", clue: "Site of binding." },
            { word: "ALLOSTERIC", clue: "Regulatory site." },
            { word: "INHIBITOR", clue: "Stops enzyme." },
            { word: "GLYCOLYSIS", clue: "Sugar splitting." },
            { word: "PYRUVATE", clue: "Glycolysis output." },
            { word: "KREBS", clue: "Citric acid cycle." },
            { word: "NADH", clue: "Electron carrier." },
            { word: "FADH", clue: "Electron carrier." },
            { word: "ETC", clue: "Electron Transport Chain." },
            { word: "OXYGEN", clue: "Final electron acceptor." },
            { word: "WATER", clue: "Respiration byproduct." },
            { word: "PROTON", clue: "H+ ion." },
            { word: "GRADIENT", clue: "Drives ATP synthase." },
            { word: "SYNTHASE", clue: "ATP maker." },
            { word: "AEROBIC", clue: "With oxygen." },
            { word: "ANAEROBIC", clue: "Without oxygen." },
            { word: "FERMENTATION", clue: "Anaerobic process." },
            { word: "LACTIC", clue: "Muscle fermentation product." },
            { word: "ETHANOL", clue: "Yeast fermentation product." },
            { word: "PHOTOSYNTHESIS", clue: "Light to chemical energy." },
            { word: "CHLOROPHYLL", clue: "Green pigment." },
            { word: "THYLAKOID", clue: "Light reaction site." },
            { word: "STROMA", clue: "Calvin cycle site." },
            { word: "RUBISCO", clue: "Carbon fixing enzyme." },
            { word: "GLUCOSE", clue: "Sugar product." },
            { word: "CARBON", clue: "Element fixed." }
        ],
        "Genetics (Intro)": [
            { word: "DNA", clue: "Genetic material." },
            { word: "RNA", clue: "Single stranded acid." },
            { word: "HELIX", clue: "Double shape." },
            { word: "BASE", clue: "A, T, C, G." },
            { word: "ADENINE", clue: "Pairs with T." },
            { word: "THYMINE", clue: "Pairs with A." },
            { word: "GUANINE", clue: "Pairs with C." },
            { word: "CYTOSINE", clue: "Pairs with G." },
            { word: "URACIL", clue: "RNA base." },
            { word: "GENE", clue: "Unit of heredity." },
            { word: "CHROMOSOME", clue: "DNA package." },
            { word: "MITOSIS", clue: "Cell cloning." },
            { word: "MEIOSIS", clue: "Gamete making." },
            { word: "HAPLOID", clue: "One set of chromosomes." },
            { word: "DIPLOID", clue: "Two sets of chromosomes." },
            { word: "GAMETE", clue: "Sex cell." },
            { word: "ZYGOTE", clue: "Fertilized egg." },
            { word: "INTERPHASE", clue: "Growth phase." },
            { word: "PROPHASE", clue: "Condense phase." },
            { word: "METAPHASE", clue: "Middle phase." },
            { word: "ANAPHASE", clue: "Apart phase." },
            { word: "TELOPHASE", clue: "Two nuclei phase." },
            { word: "CYTOKINESIS", clue: "Split phase." },
            { word: "HOMOLOGOUS", clue: "Matching pair." },
            { word: "SISTER", clue: "Identical chromatid." },
            { word: "CENTROMERE", clue: "Chromosome waist." },
            { word: "SPINDLE", clue: "Moving fiber." },
            { word: "CROSSING", clue: "DNA swap." },
            { word: "VARIATION", clue: "Genetic difference." },
            { word: "CLONE", clue: "Identical copy." }
        ],
        "Development": [
            { word: "FERTILIZATION", clue: "Sperm meets egg." },
            { word: "ACROSOME", clue: "Sperm tip." },
            { word: "CORTICAL", clue: "Reaction blocking polyspermy." },
            { word: "CLEAVAGE", clue: "Rapid division." },
            { word: "BLASTULA", clue: "Hollow ball." },
            { word: "GASTRULA", clue: "Layered embryo." },
            { word: "ECTODERM", clue: "Outer layer." },
            { word: "MESODERM", clue: "Middle layer." },
            { word: "ENDODERM", clue: "Inner layer." },
            { word: "NEURULATION", clue: "Nerve cord formation." },
            { word: "NOTOCHORD", clue: "Rod support." },
            { word: "SOMITE", clue: "Vertebrae block." },
            { word: "INDUCTION", clue: "Cell signaling." },
            { word: "DETERMINATION", clue: "Fate set." },
            { word: "DIFFERENTIATION", clue: "Specialization." },
            { word: "STEM", clue: "Unspecialized cell." },
            { word: "TOTIPOTENT", clue: "Can make all." },
            { word: "PLURIPOTENT", clue: "Can make most." },
            { word: "MORPHOGEN", clue: "Gradient signal." },
            { word: "HOX", clue: "Body plan gene." },
            { word: "APOPTOSIS", clue: "Sculpting death." },
            { word: "PLACENTA", clue: "Nutrient organ." },
            { word: "AMNION", clue: "Fluid sac." },
            { word: "YOLK", clue: "Nutrient sac." },
            { word: "CHORION", clue: "Gas exchange sac." },
            { word: "ORGANOGENESIS", clue: "Organ making." },
            { word: "LARVA", clue: "Immature form." },
            { word: "METAMORPHOSIS", clue: "Body change." },
            { word: "PUPA", clue: "Change stage." },
            { word: "IMAGO", clue: "Adult stage." }
        ],
        "Plant Bio": [
            { word: "ROOT", clue: "Anchor." },
            { word: "SHOOT", clue: "Stem and leaves." },
            { word: "LEAF", clue: "Photosynthesis site." },
            { word: "STEM", clue: "Support." },
            { word: "MERISTEM", clue: "Growth zone." },
            { word: "APICAL", clue: "Tip growth." },
            { word: "LATERAL", clue: "Width growth." },
            { word: "CAMBIUM", clue: "Wood maker." },
            { word: "BARK", clue: "Outer layer." },
            { word: "CUTICLE", clue: "Waxy coat." },
            { word: "MESOPHYLL", clue: "Leaf interior." },
            { word: "GUARD", clue: "Stomata cell." },
            { word: "TRANSPIRATION", clue: "Water loss." },
            { word: "COHESION", clue: "Water sticking." },
            { word: "ADHESION", clue: "Surface sticking." },
            { word: "TURGOR", clue: "Water pressure." },
            { word: "AUXIN", clue: "Growth hormone." },
            { word: "CYTOKININ", clue: "Division hormone." },
            { word: "GIBBERELLIN", clue: "Germination hormone." },
            { word: "ABSCISIC", clue: "Stress hormone." },
            { word: "ETHYLENE", clue: "Ripening gas." },
            { word: "TROPISM", clue: "Growth direction." },
            { word: "PHOTO", clue: "Light response." },
            { word: "GRAVI", clue: "Gravity response." },
            { word: "THIGMO", clue: "Touch response." },
            { word: "POLLEN", clue: "Male gametophyte." },
            { word: "STIGMA", clue: "Pollen catcher." },
            { word: "OVARY", clue: "Fruit precursor." },
            { word: "SEED", clue: "Embryo package." },
            { word: "FRUIT", clue: "Seed spreader." }
        ],
        "Immunology": [
            { word: "PATHOGEN", clue: "Germ." },
            { word: "ANTIGEN", clue: "ID tag." },
            { word: "ANTIBODY", clue: "Tag binder." },
            { word: "INNATE", clue: "Born with." },
            { word: "ADAPTIVE", clue: "Learned." },
            { word: "SKIN", clue: "First barrier." },
            { word: "MUCUS", clue: "Trap fluid." },
            { word: "MACROPHAGE", clue: "Big eater." },
            { word: "NEUTROPHIL", clue: "Fast eater." },
            { word: "INFLAMMATION", clue: "Red swelling." },
            { word: "HISTAMINE", clue: "Signal chemical." },
            { word: "FEVER", clue: "Heat defense." },
            { word: "BCELL", clue: "Antibody maker." },
            { word: "TCELL", clue: "Killer or helper." },
            { word: "HELPER", clue: "Manager cell." },
            { word: "CYTOTOXIC", clue: "Killer cell." },
            { word: "MEMORY", clue: "Remembering cell." },
            { word: "VACCINE", clue: "Training shot." },
            { word: "ALLERGY", clue: "Overreaction." },
            { word: "AUTOIMMUNE", clue: "Self attack." },
            { word: "LYMPH", clue: "Fluid system." },
            { word: "NODE", clue: "Filter site." },
            { word: "SPLEEN", clue: "Blood filter." },
            { word: "THYMUS", clue: "T cell school." },
            { word: "MARROW", clue: "Blood factory." },
            { word: "HIV", clue: "Immune virus." },
            { word: "AIDS", clue: "Immune failure." },
            { word: "INTERFERON", clue: "Antiviral signal." },
            { word: "COMPLEMENT", clue: "Lysis proteins." },
            { word: "CLONAL", clue: "Selection theory." }
        ]
    },
    "BIOS 344": {
        "Mendelian": [
            { word: "ALLELE", clue: "Gene variant." },
            { word: "GENOTYPE", clue: "Genetic code." },
            { word: "PHENOTYPE", clue: "Physical look." },
            { word: "DOMINANT", clue: "Masking trait." },
            { word: "RECESSIVE", clue: "Hidden trait." },
            { word: "HOMOZYGOUS", clue: "Same alleles." },
            { word: "HETEROZYGOUS", clue: "Different alleles." },
            { word: "MENDEL", clue: "Genetics father." },
            { word: "PEA", clue: "Study plant." },
            { word: "SEGREGATION", clue: "First law." },
            { word: "INDEPENDENT", clue: "Second law." },
            { word: "ASSORTMENT", clue: "Random mixing." },
            { word: "PUNNETT", clue: "Prediction grid." },
            { word: "MONOHYBRID", clue: "One trait cross." },
            { word: "DIHYBRID", clue: "Two trait cross." },
            { word: "RATIO", clue: "9:3:3:1." },
            { word: "TESTCROSS", clue: "Check parent." },
            { word: "PUREBRED", clue: "True breeding." },
            { word: "HYBRID", clue: "Mixed breeding." },
            { word: "PEDIGREE", clue: "Family tree." },
            { word: "CARRIER", clue: "Hidden holder." },
            { word: "AUTOSOMAL", clue: "Body chromosome." },
            { word: "SEX", clue: "X or Y." },
            { word: "LINKED", clue: "On same chromosome." },
            { word: "HEMOPHILIA", clue: "Bleeding disease." },
            { word: "COLORBLIND", clue: "Vision trait." },
            { word: "LETHAL", clue: "Deadly allele." },
            { word: "MULTIPLE", clue: "Blood types." },
            { word: "POLYGENIC", clue: "Height/Skin." },
            { word: "ENVIRONMENT", clue: "External factor." }
        ],
        "Extensions": [
            { word: "CODOMINANCE", clue: "Both show." },
            { word: "INCOMPLETE", clue: "Blending." },
            { word: "BLOOD", clue: "Type A, B, O." },
            { word: "ANTIGEN", clue: "Surface marker." },
            { word: "UNIVERSAL", clue: "Donor O." },
            { word: "EPISTASIS", clue: "Gene masking." },
            { word: "PLEIOTROPY", clue: "One gene many effects." },
            { word: "SICKLE", clue: "Cell anemia." },
            { word: "MALARIA", clue: "Resistance factor." },
            { word: "PENETRANCE", clue: "Percent expression." },
            { word: "EXPRESSIVITY", clue: "Degree of expression." },
            { word: "MITOCHONDRIAL", clue: "Maternal DNA." },
            { word: "CHLOROPLAST", clue: "Leaf DNA." },
            { word: "MATERNAL", clue: "Mother effect." },
            { word: "IMPRINTING", clue: "Parent specific." },
            { word: "METHYLATION", clue: "Silencing tag." },
            { word: "BARRC", clue: "Inactive X." },
            { word: "MOSAIC", clue: "Calico cat." },
            { word: "LINKAGE", clue: "Connection." },
            { word: "MAP", clue: "Gene order." },
            { word: "UNIT", clue: "Centimorgan." },
            { word: "CROSSOVER", clue: "Recombination." },
            { word: "PARENTAL", clue: "Original type." },
            { word: "RECOMBINANT", clue: "New type." },
            { word: "FREQUENCY", clue: "Percent cross." },
            { word: "CHIASMATA", clue: "Cross point." },
            { word: "TRIPLE", clue: "Point cross." },
            { word: "INTERFERENCE", clue: "Crossover block." },
            { word: "COEFFICIENT", clue: "Of coincidence." },
            { word: "LOD", clue: "Score stat." }
        ],
        "DNA Structure": [
            { word: "NUCLEOTIDE", clue: "Monomer." },
            { word: "PHOSPHATE", clue: "Backbone part." },
            { word: "SUGAR", clue: "Deoxyribose." },
            { word: "BASE", clue: "Nitrogenous." },
            { word: "PURINE", clue: "Two rings." },
            { word: "PYRIMIDINE", clue: "One ring." },
            { word: "ADENINE", clue: "Purine A." },
            { word: "GUANINE", clue: "Purine G." },
            { word: "CYTOSINE", clue: "Pyrimidine C." },
            { word: "THYMINE", clue: "Pyrimidine T." },
            { word: "URACIL", clue: "RNA U." },
            { word: "HELIX", clue: "Double shape." },
            { word: "WATSON", clue: "Discoverer." },
            { word: "CRICK", clue: "Discoverer." },
            { word: "FRANKLIN", clue: "X-ray lady." },
            { word: "CHARGAFF", clue: "Ratio rule." },
            { word: "HYDROGEN", clue: "Base bond." },
            { word: "COVALENT", clue: "Backbone bond." },
            { word: "ANTIPARALLEL", clue: "Opposite runs." },
            { word: "MAJOR", clue: "Big groove." },
            { word: "MINOR", clue: "Small groove." },
            { word: "ZDNA", clue: "Left handed." },
            { word: "BDNA", clue: "Standard form." },
            { word: "ADNA", clue: "Compact form." },
            { word: "SUPERCOIL", clue: "Twisted." },
            { word: "HISTONE", clue: "Spool protein." },
            { word: "NUCLEOSOME", clue: "Bead on string." },
            { word: "CHROMATIN", clue: "Fiber." },
            { word: "SOLENOID", clue: "Coil structure." },
            { word: "SCAFFOLD", clue: "Protein frame." }
        ],
        "Replication": [
            { word: "SEMICONSERVATIVE", clue: "Half new." },
            { word: "ORIGIN", clue: "Start site." },
            { word: "FORK", clue: "Split point." },
            { word: "BUBBLE", clue: "Opening." },
            { word: "HELICASE", clue: "Unzipper." },
            { word: "TOPOISOMERASE", clue: "Unwinder." },
            { word: "GYRASE", clue: "Bacteria topo." },
            { word: "SSBP", clue: "Stabilizer." },
            { word: "PRIMASE", clue: "RNA starter." },
            { word: "PRIMER", clue: "Start sequence." },
            { word: "POLYMERASE", clue: "Builder." },
            { word: "THREE", clue: "Main builder." },
            { word: "ONE", clue: "Cleaner." },
            { word: "LIGASE", clue: "Gluer." },
            { word: "LEADING", clue: "Continuous." },
            { word: "LAGGING", clue: "Discontinuous." },
            { word: "OKAZAKI", clue: "Fragment." },
            { word: "TELOMERE", clue: "End cap." },
            { word: "TELOMERASE", clue: "End extender." },
            { word: "PROOFREAD", clue: "Check work." },
            { word: "MISMATCH", clue: "Pair error." },
            { word: "EXCISION", clue: "Cut out." },
            { word: "DIMER", clue: "Thymine bond." },
            { word: "UVLIGHT", clue: "Dimer cause." },
            { word: "XERODERMA", clue: "Repair disease." },
            { word: "ROLLING", clue: "Circle method." },
            { word: "THETA", clue: "Circle shape." },
            { word: "PCR", clue: "Lab copy." },
            { word: "TAQ", clue: "Heat enzyme." },
            { word: "CYCLE", clue: "Repeat." }
        ],
        "Transcription": [
            { word: "CENTRAL", clue: "Dogma." },
            { word: "DNA", clue: "Template." },
            { word: "RNA", clue: "Product." },
            { word: "MRNA", clue: "Messenger." },
            { word: "TRNA", clue: "Transfer." },
            { word: "RRNA", clue: "Ribosomal." },
            { word: "SNRNA", clue: "Splicing." },
            { word: "MIRNA", clue: "Silencing." },
            { word: "PROMOTER", clue: "Start site." },
            { word: "CONSENSUS", clue: "Common seq." },
            { word: "TATA", clue: "Box." },
            { word: "SIGMA", clue: "Bacteria factor." },
            { word: "INITIATION", clue: "Start." },
            { word: "ELONGATION", clue: "Grow." },
            { word: "TERMINATION", clue: "End." },
            { word: "HAIRPIN", clue: "Stop loop." },
            { word: "RHO", clue: "Stop protein." },
            { word: "EUKARYOTE", clue: "Complex cells." },
            { word: "PROKARYOTE", clue: "Simple cells." },
            { word: "POLYMERASE", clue: "RNA maker." },
            { word: "CAP", clue: "Five prime." },
            { word: "TAIL", clue: "Poly A." },
            { word: "INTRON", clue: "Cut out." },
            { word: "EXON", clue: "Kept in." },
            { word: "SPLICING", clue: "Joining." },
            { word: "SPLICEOSOME", clue: "Cut machine." },
            { word: "LARIAT", clue: "Loop shape." },
            { word: "ALTERNATIVE", clue: "Mix match." },
            { word: "ISOFORM", clue: "Protein variant." },
            { word: "EDITING", clue: "Base change." }
        ],
        "Translation": [
            { word: "CODE", clue: "Genetic." },
            { word: "CODON", clue: "Three bases." },
            { word: "TRIPLET", clue: "Three set." },
            { word: "UNIVERSAL", clue: "All life." },
            { word: "DEGENERATE", clue: "Redundant." },
            { word: "WOBBLE", clue: "Third base." },
            { word: "START", clue: "AUG." },
            { word: "STOP", clue: "UAA, UAG, UGA." },
            { word: "METHIONINE", clue: "First amino." },
            { word: "RIBOSOME", clue: "Factory." },
            { word: "SMALL", clue: "Subunit." },
            { word: "LARGE", clue: "Subunit." },
            { word: "ASITE", clue: "Arrival." },
            { word: "PSITE", clue: "Peptide." },
            { word: "ESITE", clue: "Exit." },
            { word: "ANTICODON", clue: "tRNA match." },
            { word: "CHARGING", clue: "Add amino." },
            { word: "SYNTHETASE", clue: "Charge enzyme." },
            { word: "PEPTIDYL", clue: "Transferase." },
            { word: "TRANSLOCATION", clue: "Shift." },
            { word: "RELEASE", clue: "Factor." },
            { word: "POLYSOME", clue: "Many ribosomes." },
            { word: "CHAPERONE", clue: "Folding help." },
            { word: "SIGNAL", clue: "Address tag." },
            { word: "ER", clue: "Target organelle." },
            { word: "POST", clue: "Processing." },
            { word: "PHOSPHORYLATION", clue: "Add P." },
            { word: "GLYCOSYLATION", clue: "Add sugar." },
            { word: "CLEAVAGE", clue: "Cut protein." },
            { word: "UBIQUITIN", clue: "Death tag." }
        ],
        "Regulation": [
            { word: "OPERON", clue: "Gene cluster." },
            { word: "LAC", clue: "Lactose." },
            { word: "TRP", clue: "Tryptophan." },
            { word: "INDUCIBLE", clue: "Turn on." },
            { word: "REPRESSIBLE", clue: "Turn off." },
            { word: "OPERATOR", clue: "Control site." },
            { word: "REPRESSOR", clue: "Blocker." },
            { word: "INDUCER", clue: "Starter." },
            { word: "ACTIVATOR", clue: "Booster." },
            { word: "CAP", clue: "Catabolite protein." },
            { word: "CAMP", clue: "Signal molecule." },
            { word: "ATTENUATION", clue: "Early stop." },
            { word: "LEADER", clue: "Sequence." },
            { word: "RIBOSWITCH", clue: "RNA control." },
            { word: "CHROMATIN", clue: "DNA pack." },
            { word: "ACETYLATION", clue: "Loosen DNA." },
            { word: "METHYLATION", clue: "Tighten DNA." },
            { word: "EPIGENETICS", clue: "Above genes." },
            { word: "ENHANCER", clue: "Distal control." },
            { word: "SILENCER", clue: "Distal stop." },
            { word: "FACTOR", clue: "Protein binder." },
            { word: "TATA", clue: "Box binder." },
            { word: "INSULATOR", clue: "Boundary." },
            { word: "STABILITY", clue: "mRNA life." },
            { word: "INTERFERENCE", clue: "RNAi." },
            { word: "DICER", clue: "Cutter." },
            { word: "RISC", clue: "Silencer complex." },
            { word: "SIRNA", clue: "Short RNA." },
            { word: "MIRNA", clue: "Micro RNA." },
            { word: "UBIQUITIN", clue: "Degrade tag." }
        ],
        "Biotech": [
            { word: "CLONE", clue: "Copy." },
            { word: "VECTOR", clue: "Carrier." },
            { word: "PLASMID", clue: "Circle DNA." },
            { word: "RESTRICTION", clue: "Cut enzyme." },
            { word: "LIGASE", clue: "Paste enzyme." },
            { word: "STICKY", clue: "End type." },
            { word: "BLUNT", clue: "End type." },
            { word: "TRANSFORMATION", clue: "Uptake." },
            { word: "SELECTABLE", clue: "Marker." },
            { word: "AMPICILLIN", clue: "Antibiotic." },
            { word: "LACZ", clue: "Blue white." },
            { word: "LIBRARY", clue: "Collection." },
            { word: "CDNA", clue: "Copy DNA." },
            { word: "PCR", clue: "Amplify." },
            { word: "TAQ", clue: "Heat poly." },
            { word: "ELECTROPHORESIS", clue: "Separate." },
            { word: "AGAROSE", clue: "Gel." },
            { word: "SOUTHERN", clue: "DNA blot." },
            { word: "NORTHERN", clue: "RNA blot." },
            { word: "WESTERN", clue: "Protein blot." },
            { word: "SANGER", clue: "Sequencing." },
            { word: "DIDEOXY", clue: "Chain stop." },
            { word: "NEXTGEN", clue: "Fast seq." },
            { word: "CRISPR", clue: "Edit." },
            { word: "CAS", clue: "Cutter." },
            { word: "GUIDE", clue: "Finder." },
            { word: "TRANSGENIC", clue: "GMO." },
            { word: "KNOCKOUT", clue: "Delete." },
            { word: "CLONING", clue: "Dolly." },
            { word: "ETHICS", clue: "Moral issues." }
        ]
    }
};

// --- Data Injection (Standard Mode) ---
export const BIOS_201_DATA: Record<string, string[][]> = {
    "Cell Signaling & Metabolism": [
        ["Ligand", "Receptor", "G-Protein", "Adenylyl Cyclase", "cAMP"],
        ["Glucose", "Glycolysis", "Pyruvate", "Krebs Cycle", "ETC"],
        ["Insulin", "Tyrosine Kinase", "IRS-1", "PI3K", "Glucose Uptake"],
        ["Photon", "Photosystem II", "ETC", "Photosystem I", "NADPH"],
        ["Substrate", "Active Site", "Transition State", "Product", "Enzyme Release"],
        ["Fatty Acid", "Beta Oxidation", "Acetyl-CoA", "Krebs Cycle", "NADH/FADH2"],
        ["Signal", "GPCR", "Phospholipase C", "IP3", "Calcium Release"],
        ["Growth Factor", "RTK Dimerization", "Autophosphorylation", "Ras", "MAPK Cascade"],
        ["High Glucose", "Insulin Release", "Cell Uptake", "Glycogen Synthase", "Glycogen Storage"],
        ["Low ATP", "AMPK Activation", "Catabolism ON", "Anabolism OFF", "Energy Restore"]
    ],
    "Genetics & Cell Division": [
        ["DNA", "Transcription", "mRNA", "Translation", "Protein"],
        ["Prophase", "Metaphase", "Anaphase", "Telophase", "Cytokinesis"],
        ["Prophase I", "Metaphase I", "Anaphase I", "Telophase I", "Interkinesis"],
        ["DNA Damage", "p53 Activation", "Bax/Bak", "Cytochrome C", "Apoptosis"],
        ["Start Codon", "Small Subunit", "tRNA-Met", "Large Subunit", "Elongation"],
        ["G1 Phase", "Cyclin D", "CDK4/6", "Rb Phosphorylation", "S Phase Entry"],
        ["DNA Helix", "Helicase", "Primase", "DNA Polymerase III", "Okazaki Fragments"],
        ["Pre-mRNA", "5' Cap", "Splicing", "Poly-A Tail", "Nuclear Export"],
        ["Ribosome A Site", "Peptide Bond", "Translocation", "E Site", "tRNA Exit"],
        ["Misfolded Protein", "Ubiquitin", "Proteasome", "Degradation", "Amino Acid Recycle"]
    ],
    "Physiology & Development": [
        ["Right Atrium", "Right Ventricle", "Lungs", "Left Atrium", "Left Ventricle"],
        ["Root Hair", "Xylem", "Stem", "Leaf", "Stomata"],
        ["Acrosome Rxn", "Membrane Fusion", "Cortical Rxn", "Nuclei Fusion", "Zygote"],
        ["Zygote", "Morula", "Blastula", "Gastrula", "Neurula"],
        ["Hypothalamus", "TRH", "Anterior Pituitary", "TSH", "Thyroid Gland"],
        ["Food", "Esophagus", "Stomach", "Small Intestine", "Absorption"],
        ["Blood", "Glomerulus", "Bowman's Capsule", "Loop of Henle", "Collecting Duct"],
        ["Inhalation", "Trachea", "Bronchi", "Alveoli", "Gas Exchange"],
        ["Dehydration", "ADH Release", "Kidney Tubules", "Water Reabsorption", "Conc. Urine"],
        ["Low Calcium", "Parathyroid Hormone", "Bone Resorption", "Kidney Reuptake", "Blood Ca2+ Up"]
    ],
    "Neuroscience": [
        ["Action Potential", "Ca2+ Influx", "Vesicle Fusion", "NT Release", "Receptor Binding"],
        ["Stimulus", "Sensory Neuron", "Interneuron", "Motor Neuron", "Muscle Contraction"],
        ["Depolarization", "Na+ Influx", "Peak", "K+ Efflux", "Hyperpolarization"],
        ["Dopamine Release", "Receptor Binding", "Reward Signal", "Reuptake", "Degradation"],
        ["Glutamate", "AMPA Receptor", "Na+ Entry", "Depolarization", "Excitatory PSP"],
        ["Pain Signal", "Nociceptor", "Spinal Cord", "Thalamus", "Cortex"],
        ["Photoreceptor", "Light hits Rhodopsin", "Transducin", "PDE", "Hyperpolarization"],
        ["Sound Wave", "Eardrum", "Ossicles", "Cochlea", "Hair Cell Bending"],
        ["Long Term Potentiation", "High Freq Stim", "Mg2+ Removal", "Ca2+ Influx", "More AMPA Receptors"],
        ["Motor Cortex", "Upper Motor Neuron", "Spinal Cord", "Lower Motor Neuron", "Muscle Move"]
    ],
    "Biochemistry & Macromolecules": [
        ["Monomer", "Dehydration Synthesis", "Polymer", "Hydrolysis", "Monomer"],
        ["Amino Acid", "Peptide Bond", "Primary Structure", "Folding", "Tertiary Structure"],
        ["Enzyme", "Substrate Binding", "Induced Fit", "Catalysis", "Product Release"],
        ["Lipid Tail", "Hydrophobic Effect", "Bilayer Formation", "Membrane Fluidity", "Barrier"],
        ["Glucose", "Linear Chain", "Ring Formation", "Alpha/Beta Isomer", "Polymerization"],
        ["Nucleotide", "Phosphate Group", "Sugar", "Nitrogenous Base", "Nucleic Acid"],
        ["Saturated Fat", "Straight Chain", "Tight Packing", "Solid at Room Temp", "Storage"],
        ["Unsaturated Fat", "Double Bond", "Kink in Chain", "Loose Packing", "Liquid"],
        ["Protein Heat", "Denaturation", "Unfolding", "Loss of Function", "Aggregation"],
        ["Cholesterol", "Membrane Insertion", "Fluidity Buffer", "Low Temp Fluidity", "High Temp Stability"]
    ],
    "Plant Form & Physiology": [
        ["Seed", "Imbibition", "Radicle Emerge", "Shoot Emerge", "Photosynthesis Start"],
        ["Auxin", "Apical Tip", "Diffusion Down", "Cell Elongation", "Phototropism"],
        ["Water Potential", "Root High", "Stem Medium", "Leaf Low", "Atmosphere Very Low"],
        ["Daylight", "Pr to Pfr", "Pfr Accumulates", "Florigen", "Flowering"],
        ["Drought", "ABA Hormone", "Guard Cells Lose Turgor", "Stomata Close", "Water Saved"],
        ["Pollen", "Stigma", "Pollen Tube", "Double Fertilization", "Zygote + Endosperm"],
        ["Sugar Source", "Phloem Loading", "High Pressure", "Bulk Flow", "Sink Unloading"],
        ["Blue Light", "Phototropin", "H+ Pump", "Cell Wall Acidification", "Bending"],
        ["Ethylene", "Receptor Bind", "Ripening Genes", "Softening", "Sweetening"],
        ["Root Nodule", "Flavonoid Signal", "Rhizobium Entry", "Nitrogen Fixation", "Growth"]
    ],
    "Membrane Transport": [
        ["Small Nonpolar", "Diffusion", "Membrane Passage", "Equilibrium", "No ATP"],
        ["Water", "Aquaporin", "Osmosis", "High to Low Conc", "Volume Change"],
        ["Na+/K+ Pump", "3 Na+ Bind", "ATP Hydrolysis", "2 K+ Bind", "Pump Reset"],
        ["Glucose", "Na+ Symporter", "Cell Entry", "Gradient Use", "Active Transport"],
        ["Proton Pump", "ATP Use", "H+ Efflux", "Gradient Buildup", "Sucrose Cotransport"],
        ["Hypertonic Sol", "Water Loss", "Cell Shrink", "Plasmolysis", "Death"],
        ["Hypotonic Sol", "Water Entry", "Cell Swell", "Turgor Pressure", "Lysis Risk"],
        ["Macromolecule", "Vesicle", "Membrane Fusion", "Exocytosis", "Secretion"],
        ["Cholesterol", "LDL Receptor", "Endocytosis", "Vesicle Coat Loss", "Lysosome Fusion"],
        ["Neuron Resting", "Leaky K+ Channel", "K+ Exit", "Negative Inside", "Resting Potential"]
    ],
    "Immunology & Defense": [
        ["Pathogen", "Macrophage", "Phagocytosis", "Antigen Presentation", "Helper T Cell"],
        ["Helper T Cell", "B Cell Activation", "Clonal Expansion", "Plasma Cell", "Antibody Release"],
        ["Virus", "MHC I Display", "Cytotoxic T Cell", "Perforin Release", "Infected Cell Death"],
        ["Vaccine", "Antigen Exposure", "Memory Cell", "Secondary Response", "Rapid Defense"],
        ["Histamine", "Vasodilation", "Capillary Permeability", "Swelling", "Immune Cell Arrival"],
        ["Skin Break", "Bacteria Entry", "Neutrophil Chemotaxis", "Phagocytosis", "Pus Formation"],
        ["Allergen", "IgE Antibody", "Mast Cell Bind", "Histamine Release", "Allergic Reaction"],
        ["HIV", "CD4 Binding", "Entry", "Reverse Transcription", "Integration"],
        ["Interferon", "Neighbor Cell Signal", "Antiviral Protein Prep", "Translation Block", "Virus Stop"],
        ["Autoimmunity", "Self Antigen", "T Cell Attack", "Tissue Damage", "Inflammation"]
    ],
    "Ecology & Evolution": [
        ["Variation", "Selection Pressure", "Differential Survival", "Reproduction", "Adaptation"],
        ["Species A", "Resource Overlap", "Competition", "Niche Partitioning", "Coexistence"],
        ["Predator", "Prey Decrease", "Predator Decrease", "Prey Increase", "Predator Increase"],
        ["Nutrient", "Producer", "Primary Consumer", "Secondary Consumer", "Decomposer"],
        ["Volcano", "Bare Rock", "Lichen", "Moss/Grass", "Forest Climax"],
        ["Carbon", "Photosynthesis", "Biomass", "Respiration", "CO2 Release"],
        ["Nitrogen Gas", "Bacteria Fixation", "Ammonia", "Plant Uptake", "Protein"],
        ["Lake", "Fertilizer Runoff", "Algae Bloom", "O2 Depletion", "Fish Kill"],
        ["Genetic Drift", "Small Pop", "Random Event", "Allele Loss", "Reduced Diversity"],
        ["Isolation", "No Gene Flow", "Divergence", "Speciation", "New Species"]
    ]
};

export const BIOS_344_DATA: Record<string, string[][]> = {
    "Formal Analysis of Transmission": [
        ["Color Blindness", "XbY", "X-Linked Recessive", "Mother to Son"],
        ["Polydactyly", "Dd", "Autosomal Dominant", "50% Risk per Child"],
        ["Cystic Fibrosis", "cc", "Autosomal Recessive", "25% Risk (Carrier Parents)"],
        ["Pink Flower", "Rr", "Incomplete Dominance", "Intermediate Phenotype"],
        ["Blood Type AB", "IAIB", "Codominance", "Both Antigens Expressed"],
        ["Labrador Coat Color", "B_ee", "Epistasis", "Pigment Deposition Blocked"],
        ["Hemophilia", "Carrier Mother", "Normal Father", "Son Affected", "Daughter Carrier"],
        ["Manx Cat", "TL Gene", "Lethal Allele", "2:1 Ratio", "Dead Homozygotes"],
        ["Height", "Multiple Genes", "Additive Effect", "Bell Curve", "Quantitative Trait"],
        ["Linked Genes", "No Crossing Over", "Parental Gametes", "Offspring Match Parents", "High Freq"],
        ["Linked Genes", "Crossing Over", "Recombinant Gametes", "New Combinations", "Low Freq"]
    ],
    "The Nature of Genes & Mapping": [
        ["Mitochondrial Myopathy", "mt-DNA", "Maternal Inheritance", "All Offspring Affected"],
        ["Down Syndrome", "Trisomy 21", "Nondisjunction", "Gene Dosage Imbalance"],
        ["Turner Syndrome", "XO", "Monosomy", "Female, Sterile"],
        ["Recombination", "Crossing Over", "Chiasmata", "Genetic Diversity"],
        ["Linkage Map", "Recombination Freq", "Centimorgan", "Locus Distance"],
        ["Klinefelter", "XXY", "Nondisjunction", "Male, Sterile", "Barr Body Present"],
        ["Deletion", "Chromosome Break", "Segment Lost", "Gene Imbalance", "Cri-du-chat"],
        ["Translocation", "Non-Homologous Exchange", "Philadelphia Chromosome", "Fusion Gene", "Cancer"],
        ["Inversion", "Break & Flip", "Loop in Meiosis", "Crossover suppression", "Reduced Fertility"],
        ["3 Point Cross", "Double Crossover", "Least Frequent Class", "Middle Gene ID", "Map Order"]
    ],
    "Manipulation & Engineering": [
        ["Phage Integration", "Prophage", "Lysogeny", "Latent Viral DNA"],
        ["Jumping Gene", "Transposase", "Transposition", "Insertional Mutagenesis"],
        ["Lac Operon (Lactose+)", "Repressor Inactive", "Induction", "Transcription ON"],
        ["Recombinant DNA", "Sticky Ends", "Ligase", "Transformation"],
        ["PCR", "Denaturation", "Annealing", "Extension"],
        ["CRISPR-Cas9", "gRNA", "Cas9 Nuclease", "Double Strand Break"],
        ["Gene Cloning", "Plasmid Vector", "Restriction Cut", "Insert Gene", "Bacteria Uptake"],
        ["Blue-White Screen", "X-Gal", "LacZ Disruption", "White Colony", "Successful Insert"],
        ["Sanger Seq", "ddNTP", "Chain Termination", "Gel Electrophoresis", "Read Sequence"],
        ["Western Blot", "Protein Gel", "Transfer Membrane", "Antibody Probe", "Visualize Protein"],
        ["Knockout Mouse", "Embryonic Stem Cell", "Homologous Recomb", "Chimera", "Breeding Pure"]
    ],
    "Population Genetics": [
        ["Hardy-Weinberg", "p + q = 1", "p^2 + 2pq + q^2", "Null Hypothesis", "No Evolution"],
        ["Bottleneck", "Disaster", "Pop Reduction", "Allele Loss", "Genetic Drift"],
        ["Founder Effect", "Migration", "Small Group", "Gene Pool Skew", "New Population"],
        ["Heterozygote Advantage", "Malaria", "Sickle Cell Trait", "Selection Favors Aa", "Allele Maintained"],
        ["Assortative Mating", "Like picks Like", "Homozygosity Up", "Heterozygosity Down", "No Allele Change"],
        ["Mutation", "New Allele", "Selection Pressure", "Frequency Increase", "Evolution"],
        ["Gene Flow", "Immigration", "New Alleles", "Homogenization", "Populations Merge"],
        ["Directional Selection", "Extreme Phenotype", "Higher Fitness", "Curve Shift", "Evolution"],
        ["Stabilizing Selection", "Average Phenotype", "Higher Fitness", "Variance Drops", "Stasis"],
        ["Disruptive Selection", "Both Extremes", "Higher Fitness", "Bimodal Curve", "Speciation"]
    ],
    "DNA Repair & Mutation": [
        ["UV Light", "Thymine Dimer", "Distortion", "Excision Repair", "Resealing"],
        ["Replication Error", "Mismatch", "MutS/MutL", "Excision", "Correct Base"],
        ["X-Rays", "Double Strand Break", "NHEJ", "Indel Mutation", "Error Prone"],
        ["Depurination", "Base Loss", "AP Site", "AP Endonuclease", "Repair"],
        ["Deamination", "C to U", "Uracil Glycosylase", "Base Removal", "Repair"],
        ["Silent Mutation", "Wobble Base", "Same Amino Acid", "No Effect", "Neutral"],
        ["Missense Mutation", "Base Change", "Diff Amino Acid", "Protein Altered", "Disease Risk"],
        ["Nonsense Mutation", "Stop Codon", "Truncation", "Short Protein", "Loss of Function"],
        ["Frameshift", "Indel 1bp", "Reading Frame Shift", "Garbage Protein", "Severe Effect"],
        ["Tautomeric Shift", "Base Isomer", "Wrong Pairing", "Replication", "Point Mutation"]
    ],
    "Prokaryotic Gene Regulation": [
        ["Trp Operon", "High Tryptophan", "Repressor Bound", "Operator Blocked", "Transcription OFF"],
        ["Trp Operon", "Low Tryptophan", "Repressor Inactive", "Operator Open", "Transcription ON"],
        ["Lac Operon", "No Lactose", "Repressor Bound", "Loop DNA", "OFF"],
        ["Lac Operon", "Lactose + Glucose", "Repressor Gone", "Low cAMP", "Low Transcription"],
        ["Lac Operon", "Lactose Only", "High cAMP", "CAP Binding", "High Transcription"],
        ["Attenuation", "Leader Peptide", "Ribosome Stall", "Stem Loop", "Transcription Continue"],
        ["Quorum Sensing", "Autoinducer", "Threshold Conc", "Group Behavior", "Biofilm"],
        ["Lytic Switch", "CI Repressor", "Cro Protein", "Competition", "Lysis vs Lysogeny"],
        ["Sigma Factor", "Heat Shock", "Sigma 32", "Chaperones", "Survival"],
        ["Riboswitch", "Metabolite Bind", "mRNA Structure", "Translation Block", "Feedback"]
    ],
    "Eukaryotic Gene Regulation": [
        ["Chromatin", "Acetylation", "Histone Loosening", "Access Open", "Transcription ON"],
        ["Chromatin", "Methylation", "Tight Packing", "Heterochromatin", "Transcription OFF"],
        ["Promoter", "TATA Box", "TBP Binding", "Gen. Transcription Factors", "Pol II Recruit"],
        ["Enhancer", "Activator Bind", "DNA Bending", "Mediator Complex", "Boost Transc."],
        ["Silencer", "Repressor Bind", "Block Activator", "Recruit Deacetylase", "Stop Transc."],
        ["Alternative Splicing", "Exon Skip", "Intron Retain", "Isoforms", "Protein Diversity"],
        ["mRNA Stability", "Poly-A Length", "Deadenylase", "Decay", "Translation Stop"],
        ["miRNA", "RISC Complex", "mRNA Binding", "Cleavage/Block", "Silence"],
        ["Signal Transduction", "Phosphorylation", "Transcription Factor", "Nuclear Entry", "Gene On"],
        ["Imprinting", "Methylation", "Parent Specific", "One Allele Off", "Monoallelic Expr"]
    ],
    "Advanced Genomics": [
        ["Genome", "Shotgun Seq", "Contig Assembly", "Gap Filling", "Draft Sequence"],
        ["Transcriptome", "RNA-Seq", "cDNA Library", "Read Count", "Expr Levels"],
        ["Proteome", "Mass Spec", "Peptide Mass", "Database Match", "Protein ID"],
        ["Metagenomics", "Env Sample", "Seq All DNA", "Species ID", "Microbiome Profile"],
        ["Bioinformatics", "BLAST", "Sequence Alignment", "Homology", "Function Infer"],
        ["Synteny", "Gene Order", "Conserved Blocks", "Evolutionary Hist", "Chrom Rearrangement"],
        ["GWAS", "SNP Chip", "Pop Scans", "Disease Correl", "Risk Loci"],
        ["Microarray", "Probe Hybridization", "Fluorescence", "Compare Samples", "Heatmap"],
        ["Epigenome", "Bisulfite Seq", "Methylation Map", "Regulation State", "Differentiation"],
        ["Phylogeny", "Molecular Clock", "Seq Divergence", "Tree Building", "Ancestor Date"]
    ]
};

// --- Helpers ---

export const getGameCategories = (course: Course, mode: GameMode): string[] => {
    if (mode === GameMode.LEXICON) {
        return Object.keys(QUESTION_BANK[course]);
    }
    const data = course === Course.BIOS201 ? BIOS_201_DATA : BIOS_344_DATA;
    return Object.keys(data);
};

export const getGameLevels = (course: Course, mode: GameMode, category: string): string[] => {
    if (mode === GameMode.LEXICON) {
        // For Lexicon, we generate levels dynamically, but for UI selection we return placeholder
        return ["Generate Puzzle"];
    }
    const data = course === Course.BIOS201 ? BIOS_201_DATA : BIOS_344_DATA;
    const levels = data[category] || [];
    return levels.map((_, idx) => `Level ${idx + 1}`);
};

// Collect all unique terms from a course to use as distractors
const getDistractorPool = (course: Course): string[] => {
  const data = course === Course.BIOS201 ? BIOS_201_DATA : BIOS_344_DATA;
  const set = new Set<string>();
  Object.values(data).forEach(cat => cat.forEach(seq => seq.forEach(item => set.add(item))));
  return Array.from(set);
};

export const shuffle = (array: string[]) => {
  return [...array].sort(() => Math.random() - 0.5);
};

const generateOptions = (correct: string, pool: string[]): string[] => {
  const distractors = pool.filter(i => i !== correct);
  const shuffledDistractors = shuffle(distractors).slice(0, 3);
  return shuffle([...shuffledDistractors, correct]);
};

export const getSequence = (course: Course, topic: string, levelIndex: number): GameSequence => {
  const pool = getDistractorPool(course);
  const data = course === Course.BIOS201 ? BIOS_201_DATA : BIOS_344_DATA;
  const categoryLevels = data[topic] || [];
  
  const safeIndex = levelIndex % categoryLevels.length;
  const rawLevel = categoryLevels[safeIndex];
  
  const steps: SequenceStep[] = [];

  if (course === Course.BIOS201) {
    steps.push({
      prompt: "Start of Pathway",
      label: rawLevel[0],
      options: generateOptions(rawLevel[0], pool)
    });

    for (let i = 1; i < rawLevel.length; i++) {
      steps.push({
        prompt: `Previous: ${rawLevel[i-1]}`,
        label: rawLevel[i],
        options: generateOptions(rawLevel[i], pool)
      });
    }

  } else {
    const standardPrompts = ["Phenotype", "Genotype", "Pattern", "Outcome/Risk"];
    for(let i = 0; i < rawLevel.length - 1; i++) {
        let promptText = "";
        if (i < standardPrompts.length) {
            promptText = `${standardPrompts[i]}: ${rawLevel[i]}`;
        } else {
            promptText = `Previous: ${rawLevel[i]}`;
        }
        
        steps.push({
            prompt: promptText,
            label: rawLevel[i+1],
            options: generateOptions(rawLevel[i+1], pool)
        });
    }
  }

  return {
    id: `seq_${course}_${topic.replace(/\s/g, '')}_${levelIndex}`,
    steps
  };
};

export const getLexiconSequence = (course: Course, topic: string, levelIndex: number): GameSequence => {
  return {
    id: `lex_${course}_${topic.replace(/[^a-zA-Z0-9]/g, '')}_${levelIndex}`,
    steps: []
  };
};

export const getTotalLevels = (course: Course, topic: string) => {
    // Check standard data first
    const data = course === Course.BIOS201 ? BIOS_201_DATA : BIOS_344_DATA;
    if (data[topic]) return data[topic].length;
    
    // Fallback for Lexicon
    return 1;
};

// --- Crossword Helpers ---
export const getCrosswordLevels = (course: Course, category: string): string[] => {
    return ["Level 1"];
};

export const getCrosswordData = (course: Course, category: string, levelIndex: number): CrosswordWord[] => {
    return [];
};