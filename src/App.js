import React, { Component } from "react";
import IssueTable from "./components/IssueTable";
import { equipment, maintenance } from "./feathers";
import { photoBase, socket } from "./feathers/REST";
import { Modal } from "antd";
import WARNING from "./assets/images/warning.svg";
import FIXED_ICON from "./assets/images/fixed.svg";
import alertSound from "./assets/sounds/alert.mp3";
import clapsSound from "./assets/sounds/claps.mp3";
import _ from "lodash";
import Select from "react-select";
import EquipmentType from "./components/EquimentType";
import { distinct } from "./utils/collections";

Array.prototype.groupBy = function (prop) {
  return this.reduce(function (groups, item) {
    const val = item[prop];
    groups[val] = groups[val] || [];
    groups[val].push(item);
    return groups;
  }, {});
};

const formatGroupLabel = (data) => (
  <div style={groupStyles}>
    <span>{data.label}</span>
    <span style={groupBadgeStyles}>{data.options.length}</span>
  </div>
);

const colourStyles = {
  control: (styles) => ({
    ...styles,
    backgroundColor: "transparent",
    color: "white",
    minWidth: 100,
  }),
  option: (styles, { data, isDisabled, isFocused, isSelected }) => {
    return {
      ...styles,
      backgroundColor: "transparent",
      color: "black",
    };
  },
  input: (styles) => ({ ...styles, color: "red" }),
  placeholder: (styles) => ({ ...styles }),
  singleValue: (styles, { data }) => ({
    ...styles,
    color: "white",
    boder: "0px",
  }),
  indicatorSeparator: (styles) => ({ ...styles, display: "none" }),
};

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      timer: 10,
      showTimer: false,
      intervalId: "",
      inService: [],
      outOfService: [],
      reported: [],
      inRevision: [],
      solved: [],
      fakeReport: [],
      allMaintanance: [],
      equipment: {},
      groups: {},
      alerted: [],
      groupsKeys: [],
      openEquipments: false,
      selectedGroup: null,
      selectedGroupData: {},
      selectOptions: [],
      selectedOpts: null,
      updated: 0,
    };
    this.audio = new Audio(alertSound);
    this.claps = new Audio(clapsSound);
  }

  componentDidMount() {
    this.fetchEquipment();
    this.fetchMaintenance();
    this.maintenanceTime();
    this.loadEquipmentOutService();

    socket.on("equipment patched", (el) => {
      if ([2, 1].includes(el.status_id) && el.status_change) {
        const equipment =
          el.status_id == 2
            ? this.state.alerted.includes(Number(el.equipment_id))
            : false;
        if (el.status_id == 2) {
          if (!equipment) {
            this.setState({
              ...this.state,
              alerted: [...this.state.alerted, Number(el.equipment_id)],
            });
            this.handleEquipmentAlert(el);
          }
        } else if (el.status_id == 1) {
          this.setState({
            ...this.state,
            alerted: _.remove(
              this.state.alerted,
              (el) => el == Number(el.equipment_id)
            ),
          });
          this.handleEquipmentAlert(el);
        }
      } else {
        this.setState({
          ...this.state,
          alerted: this.state.alerted.filter(
            (it) => it !== Number(el.equipment_id)
          ),
        });
      }
      this.setState({ updated: this.state.updated + 1 });
      this.fetchEquipment();
    });

    socket.on("maintenance patched", (el) => {
      this.fetchMaintenance();
    });
    socket.on("maintenance created", (el) => {
      this.fetchMaintenance();
    });
  }

  loadEquipmentOutService() {
    return equipment
      .find({ query: { status_id: 2, $limit: 10000 } })
      .then(({ data }) => {
        this.setState({ alerted: data.map((it) => Number(it.id)) });
        return data;
      });
  }

  play = () => {
    try {
      this.audio.play();
    } catch (error) {
      console.error(`sound error ${error.message}`);
    }
  };

  playFix = () => {
    try {
      this.claps.play();
    } catch (error) {
      console.info(`sound fix ${error.message}`);
    }
  };

  async fetchEquipment() {
    const { data } = await equipment.find({ query: { $limit: 10000 } });
    const unique = [
      { label: "Todos", value: null },
      ..._.sortBy(
        distinct(data, "type_group").map((el) => ({
          label: el.type_group,
          value: el.type_group,
        })),
        ["label"]
      ),
    ];
    this.setState({ selectOptions: unique });
    this.manageEquipments(data);
  }

  async fetchMaintenance() {
    const { data, totals } = await maintenance.find({
      query: { $limit: 10000 },
    });
    this.manageMaintenance(data, totals);
  }

  maintenanceTime = async () => {
    setInterval(() => {
      this.fetchMaintenance();
      this.fetchEquipment();
    }, 7000);
  };

  manageEquipments(data) {
    const groups = data.groupBy("type_id");
    const groupsKeys = Object.keys(groups).map((el) => ({
      key: el,
      type_group: groups[el][0].type_group,
    }));

    const inService = data.filter((equipment) => equipment.status_id === 1);
    const outOfService = data.filter((equipment) => equipment.status_id === 2);
    this.setState({ inService, outOfService, groups, groupsKeys });
  }

  manageMaintenance(data, { reportado, revision, solucionado, falso_reporte }) {
    this.setState({
      reported: reportado,
      inRevision: revision,
      solved: solucionado,
      fakeReport: falso_reporte,
      allMaintanance: data,
    });
  }

  handleEquipmentAlert(el) {
    this.stopAll();
    if (el.status_id === 2) {
      this.startTimer(el);
      this.play();
    } else if (el.status_id === 1) {
      this.startTimer(el);
      this.playFix();
    }
  }

  stopAll() {
    this.claps.pause();
    this.claps.currentTime = 0;
    this.audio.pause();
    this.currentTime = 0;
    this.setState({ showTimer: false, timer: 0 });
  }

  startTimer = (equipment) => {
    clearInterval(this.state.intervalId);
    const intervalId = setInterval(this.setTimer, 1000);
    this.setState({ showTimer: true, intervalId, equipment, timer: 10 });
  };
  setTimer = () => {
    const { timer } = this.state;
    if (timer <= 1) {
      this.stopTimer();
      this.setState({ showTimer: false, equipment: {}, timer: 10 });
    } else this.setState({ timer: timer - 1 });
  };
  stopTimer = () => {
    const { intervalId } = this.state;
    clearInterval(intervalId);
  };

  openEquipment = (key, data) => {
    this.setState({
      openEquipments: true,
      selectedGroup: key,
      selectedGroupData: data,
    });
  };

  closeEquipment = () => {
    this.setState({ openEquipments: false });
  };

  render() {
    const {
      showTimer,
      timer,
      equipment,
      allMaintanance,
      groups,
      groupsKeys,
    } = this.state;

    const onChange = (val) => {
      this.setState({ selectedOpts: val.value });
    };
    const isFixed = equipment.status_id == 1;
    return (
      <div className="appBackground fullSize">
        <Modal
          visible={showTimer}
          onCancel={() => this.setState({ showTimer: false })}
        >
          {showTimer && (
            <div>
              <img src={isFixed ? FIXED_ICON : WARNING} alt="" />
              <span className="ml-3" style={{ fontSize: 16 }}>
                {isFixed
                  ? `El equipo ${equipment.internal_id} ha 
entrado en operación`
                  : `El equipo ${equipment.internal_id} reporta una falla.`}
              </span>
            </div>
          )}
          <div className="mt-3">Este mensaje se cerrará en... {timer}</div>
        </Modal>
        <EquipmentType
          updated={this.state.updated}
          isOpen={this.state.openEquipments}
          onClose={this.closeEquipment}
          selected={this.state.selectedGroup}
          {...this.state.selectedGroupData}
        />
        <div className="gradientBackground fullSize">
          <div className="container-fluid">
            <div className="row p-3">
              <div className="col-7">
                <div className="row justify-content-between">
                  <div className="col-12 px-0 pb-3">
                    <IssueTable data={allMaintanance.slice(0, 10)} />
                  </div>
                </div>
              </div>
              <div className="col-5 mt-3">
                <div
                  className="contentBackground p-3 row m-0 flex-wrap"
                  style={{ borderRadius: 14 }}
                >
                  <div className="col-12 row mb-2 d-flex justify-content-end align-items-center">
                    <span className="hugeText">Selector de grupo: </span>
                    <Select
                      hideSelectedOptions
                      isLoading={this.state.selectOptions.length === 0}
                      isSearchable={false}
                      defaultValue={{ label: "Todos", value: null }}
                      options={this.state.selectOptions}
                      formatGroupLabel={formatGroupLabel}
                      styles={colourStyles}
                      onChange={onChange}
                    />
                  </div>
                  <div className="col-12 row mb-2">
                    <span className="hugeText">EQUIPOS</span>
                  </div>
                  {groupsKeys
                    .filter(
                      ({ type_group }) =>
                        type_group === this.state.selectedOpts ||
                        this.state.selectedOpts === null
                    )
                    .map(({ key }) => {
                      const status = groups[key].groupBy("status_id");
                      const damaged = status["2"] ? status["2"].length : 0;
                      const percent = (damaged * 100) / groups[key].length;
                      const total = 100 - percent;
                      return (
                        <div
                          className="col-6  mb-3 px-2 flex-wrap text-break"
                          style={{ wordBreak: "break-word" }}
                          onClick={() =>
                            this.openEquipment(key, {
                              type: groups[key][0].type,
                              disp: `${total.toFixed(0)}%`,
                              use: `${groups[key].length}`,
                              dmg: `${damaged}`,
                            })
                          }
                          key={key}
                        >
                          <div className="contentBackground2 py-1 d-flex pl-2 pr-2 col-12 flex-wrap">
                            <div className="d-flex justify-content-start flex-wrap text-break col-12">
                              <img
                                src={photoBase + groups[key][0].type_photo}
                                alt=""
                                style={{ height: 67, objectFit: "contain" }}
                              />
                              <div
                                className="d-flex flex-column flex-wrap text-wrap text-break align-items-start  p-0"
                                style={{ wordBreak: "break-word" }}
                              >
                                {groups[key][0].type}
                                <div className="d-flex flex-wrap text-break">
                                  <div>Disp: &nbsp;</div>
                                  <div>{total.toFixed(0)}% &nbsp; | &nbsp;</div>
                                  <div
                                    style={{
                                      fontSize: 18,
                                      display: "flex",
                                      alignItems: "center",
                                      fontWeight: "bold",
                                      flexWrap: "wrap",
                                    }}
                                  >
                                    {groups[key].length} -{" "}
                                    <span
                                      className={damaged > 0 ? "colorRed" : ""}
                                    >
                                      {damaged}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const groupStyles = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
};
const groupBadgeStyles = {
  backgroundColor: "transparent",
  borderRadius: "2em",
  color: "#172B4D",
  display: "inline-block",
  fontSize: 12,
  fontWeight: "normal",
  lineHeight: "1",
  minWidth: 1,
  padding: "0.16666666666667em 0.5em",
  textAlign: "center",
};

export default App;
